import type { Edition } from "@/lib/theme";

const PICTURE = {
  light: ".edition-print",
  dark: ".edition-night",
  comic: ".edition-comic",
};
const PLATES_PER_GESTURE = { light: 2, dark: 2, comic: 3 };
const MAX_STAGGER_MS = 220;
const GESTURE_WINDOW_MS = 700;

let presses = 0;
let pressedAt = -Infinity;
const running = new Set<() => void>();

const isLoaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
const load = (src: string) => Object.assign(new Image(), { src }).decode();
const decodeEvenIfFileSwaps = (img: HTMLImageElement) =>
  img.decode().catch(async () => {
    if (isLoaded(img)) return;
    await new Promise((done) => img.addEventListener("load", done, { once: true }));
  });
const settleStyles = () => void document.body.offsetWidth;
const fileOf = (image: string) => /url\("([^"]+)"/.exec(image)?.[1] ?? "";

const loadedOrReplacedByBrowser = (images: string[]) =>
  Promise.allSettled(images.map((image) => load(fileOf(image))));

export function changePlates(
  next: Edition,
  origin: { x: number; y: number },
  commit: () => void,
): void {
  const press = ++presses;
  const pressed = (pressedAt = performance.now());
  for (const end of running) end();

  const plates = [...document.querySelectorAll<HTMLElement>(".plate, .overplate")];
  for (const plate of plates) {
    const isStillWaitingForArt = plate.querySelector(":scope > .held") !== null;
    if (isStillWaitingForArt) continue;
    const old = [...plate.querySelectorAll<HTMLImageElement>(":scope > picture img")].find(
      (img) => img.offsetWidth > 0,
    );
    if (old && isLoaded(old)) old.parentElement?.classList.add("held");
  }
  const hero = [...document.querySelectorAll<HTMLElement>(".hero-plate, .hero-breakout")];
  const pins = hero.map((layer) => getComputedStyle(layer).backgroundImage);

  const { classList } = document.documentElement;
  classList.add("recolouring");
  commit();
  settleStyles();
  classList.remove("recolouring");

  for (const plate of plates) {
    const held = plate.querySelector(":scope > .held");
    const img = plate.querySelector<HTMLImageElement>(`:scope > ${PICTURE[next]} img`);
    const release = () => held?.classList.remove("held");
    if (!img || !held || held.contains(img)) release();
    else {
      void print(
        [plate],
        decodeEvenIfFileSwaps(img),
        () => [`url("${img.currentSrc}")`],
        release,
        img,
      );
    }
  }

  const release = () => hero.forEach((layer) => (layer.style.backgroundImage = ""));
  release();
  const images = hero.map((layer) => getComputedStyle(layer).backgroundImage);
  const { backgroundPosition, backgroundSize } = getComputedStyle(hero[0] ?? document.body);
  const heroPlace = `${backgroundPosition} / ${backgroundSize}`;
  if (hero.length > 0 && images[0] !== pins[0]) {
    hero.forEach((layer, i) => (layer.style.backgroundImage = pins[i] ?? ""));
    void print(hero, loadedOrReplacedByBrowser(images), () => images, release);
  }

  async function print(
    hosts: HTMLElement[],
    decoded: Promise<unknown>,
    images: () => string[],
    release: () => void,
    img?: HTMLImageElement,
  ) {
    await decoded;
    const isSuperseded = press !== presses;
    if (isSuperseded) return;
    const boxes = hosts.map((host) => host.getBoundingClientRect());
    const [box] = boxes;
    if (!box) return;
    const late = performance.now() - pressed;
    if (box.bottom < 0 || box.top > innerHeight || late > GESTURE_WINDOW_MS) return release();

    const far = Math.hypot(
      Math.max(box.left - origin.x, 0, origin.x - box.right),
      Math.max(box.top - origin.y, 0, origin.y - box.bottom),
    );
    const delay = Math.min(far / Math.hypot(innerWidth, innerHeight), 1) * MAX_STAGGER_MS - late;
    const [, oldCutOut] = hosts;
    let hiddenOnceCovered: Animation | undefined;
    const moving = lay({
      hosts,
      img,
      look: `to-${next}`,
      plates: PLATES_PER_GESTURE[next],
      images: images(),
      place: heroPlace,
      delay: Math.max(delay, 0),
      release: () => {
        release();
        hiddenOnceCovered?.cancel();
      },
    });
    if (moving) {
      hiddenOnceCovered = oldCutOut?.animate(
        { backgroundImage: ["none", "none"] },
        { delay: Math.max(delay, 0) + 200, duration: GESTURE_WINDOW_MS },
      );
    }
  }
}

export const isPressing = () =>
  running.size > 0 || performance.now() - pressedAt < 2 * GESTURE_WINDOW_MS;

function lay({
  hosts,
  img,
  look,
  plates,
  images: [art, cut = "none"],
  place = "",
  delay,
  release,
}: {
  hosts: HTMLElement[];
  img: HTMLImageElement | undefined;
  look: string;
  plates: number;
  images: string[];
  place?: string;
  delay: number;
  release: () => void;
}): boolean {
  const isLeaning = !!img?.closest(".live");
  const boxes = hosts.map((host) =>
    isLeaning
      ? new DOMRect(0, 0, host.offsetWidth, host.offsetHeight)
      : host.getBoundingClientRect(),
  );
  const picture =
    img && isLeaning
      ? new DOMRect(img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight)
      : (img ?? hosts[0])?.getBoundingClientRect();
  const sheets = hosts.map((host, i) => {
    const sheet = document.createElement("div");
    sheet.className = `sheet ${look}`;
    const at = boxes[i];
    if (at && picture) {
      sheet.style.cssText = `--at: ${delay}ms; --art: ${art}; --cut: ${cut}; --place: ${img ? "0 0 / 100% 100%" : place};
        --w: ${picture.width}px; --h: ${picture.height}px; --x: ${picture.left - at.left}px; --y: ${picture.top - at.top}px;
        --pw: ${at.width}px; inset: 0`;
    }
    for (let n = 0; n < plates; n++) sheet.append(document.createElement("i"));
    host.append(sheet);
    return sheet;
  });
  const end = () => {
    running.delete(end);
    release();
    for (const sheet of sheets) sheet.remove();
  };
  const endUnlessEnded = () => {
    if (running.has(end)) end();
  };
  running.add(end);
  const moves = sheets.flatMap((sheet) => sheet.getAnimations({ subtree: true }));
  Promise.all(moves.map((move) => move.finished)).then(end, endUnlessEnded);
  return moves.length > 0;
}
