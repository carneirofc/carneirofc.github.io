import type { Edition } from "@/lib/theme";

const PICTURE = {
  light: ".edition-print",
  dark: ".edition-night",
  comic: ".edition-comic",
};
/** Layers per gesture (press.css): the key plate and a roller; two lights; cyan, magenta and the full picture. */
const PLATES = { light: 2, dark: 2, comic: 3 };
/** The same for a timed change. */
const TURN_PLATES = { light: 5, dark: 5, comic: 3 };
/** ms: the farthest picture starts this late, and later than PAGE there is no gesture. */
const STAGGER = 220;
const PAGE = 700;

let presses = 0;
let pressedAt = -Infinity;
/** Ends each gesture still running, with its new picture in place. */
const running = new Set<() => void>();

const isLoaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
const load = (src: string) => Object.assign(new Image(), { src }).decode();
/** Turning a phone swaps a plate's file and rejects its decode: then wait for the new
    file. If none ever comes, the old picture stays. */
const decode = (img: HTMLImageElement) =>
  img.decode().catch(async () => {
    if (isLoaded(img)) return;
    await new Promise((done) => img.addEventListener("load", done, { once: true }));
  });
/** The first file of a computed background-image: `url()` or `image-set()`. */
const fileOf = (image: string) => /url\("([^"]+)"/.exec(image)?.[1] ?? "";

/**
 * Changes the edition: `commit` switches the page at once, then each picture on
 * screen is printed over the old one, nearest to `origin` first (press.css).
 * The old art stays until the new art is decoded, so no panel is ever empty.
 */
export function changePlates(
  next: Edition,
  origin: { x: number; y: number },
  commit: () => void,
): void {
  const press = ++presses;
  const pressed = (pressedAt = performance.now());
  for (const end of running) end();

  // Hold what is on screen: `.held` for a <picture>, an inline image for the hero.
  const plates = [...document.querySelectorAll<HTMLElement>(".plate")];
  for (const plate of plates) {
    if (plate.querySelector(".held")) continue; // its art never came
    const old = [...plate.querySelectorAll("img")].find((img) => img.offsetWidth > 0);
    if (old && isLoaded(old)) old.parentElement?.classList.add("held");
  }
  const hero = [...document.querySelectorAll<HTMLElement>(".hero-plate, .hero-breakout")];
  const pins = hero.map((layer) => getComputedStyle(layer).backgroundImage);

  // Without this every link and button would fade to its new colour after the page.
  const { classList } = document.documentElement;
  classList.add("recolouring");
  commit();
  void document.body.offsetWidth; // the new colours are final before transitions return
  classList.remove("recolouring");

  for (const plate of plates) {
    const held = plate.querySelector(".held");
    const img = plate.querySelector<HTMLImageElement>(`${PICTURE[next]} img`);
    const release = () => held?.classList.remove("held");
    if (!img || !held || held.contains(img)) release();
    else {
      void print([plate], decode(img), () => [`url("${img.currentSrc}")`], release, img);
    }
  }

  const release = () => hero.forEach((layer) => (layer.style.backgroundImage = ""));
  release();
  const images = hero.map((layer) => getComputedStyle(layer).backgroundImage);
  const { backgroundPosition, backgroundSize } = getComputedStyle(hero[0] ?? document.body);
  const heroPlace = `${backgroundPosition} / ${backgroundSize}`;
  if (hero.length > 0 && images[0] !== pins[0]) {
    hero.forEach((layer, i) => (layer.style.backgroundImage = pins[i] ?? ""));
    void print(
      hero,
      // Settled, not loaded: the browser may pick another file (no AVIF, a new crop).
      Promise.allSettled(images.map((image) => load(fileOf(image)))),
      () => images,
      release,
    );
  }

  async function print(
    hosts: HTMLElement[],
    decoded: Promise<unknown>,
    images: () => string[],
    release: () => void,
    img?: HTMLImageElement,
  ) {
    await decoded;
    if (press !== presses) return; // a later press owns the picture
    const boxes = hosts.map((host) => host.getBoundingClientRect());
    const [box] = boxes;
    if (!box) return;
    const late = performance.now() - pressed;
    if (box.bottom < 0 || box.top > innerHeight || late > PAGE) return release();

    const far = Math.hypot(
      Math.max(box.left - origin.x, 0, origin.x - box.right),
      Math.max(box.top - origin.y, 0, origin.y - box.bottom),
    );
    const delay = Math.min(far / Math.hypot(innerWidth, innerHeight), 1) * STAGGER - late;
    let bare: Animation | undefined;
    const moving = lay({
      hosts,
      img,
      look: `to-${next}`,
      plates: PLATES[next],
      images: images(),
      place: heroPlace,
      delay: Math.max(delay, 0),
      release: () => {
        release();
        bare?.cancel();
      },
    });
    // The old cut-out is a little wider than the new one: out of sight once covered.
    if (moving) {
      bare = hosts[1]?.animate(
        { backgroundImage: ["none", "none"] },
        { delay: Math.max(delay, 0) + 200, duration: PAGE },
      );
    }
  }
}

/** Whether pictures are changing, or are about to because the edition just did. */
export const isPressing = () => running.size > 0 || performance.now() - pressedAt < 2 * PAGE;

/**
 * Prints `next`, a loaded and decoded `<picture>` of the edition on screen, over
 * the one the plate shows, and leaves it in its place. The timed change
 * (pictures.ts).
 */
export function turnPlate(plate: HTMLElement, next: HTMLPictureElement, edition: Edition): void {
  const old = plate.querySelector<HTMLPictureElement>(PICTURE[edition]);
  const img = next.querySelector("img");
  if (!old || !img) return;
  // In place from the start, behind the old one: a change cut short is a finished one.
  old.before(next);
  old.classList.add("held");
  const width = innerWidth;
  const resized = () => innerWidth !== width && end();
  const end = () => {
    for (const finish of running) finish();
  };
  addEventListener("resize", resized);
  lay({
    hosts: [plate],
    img,
    look: `turn turn-${edition}${Math.random() < 0.5 ? " back" : ""}`,
    plates: TURN_PLATES[edition],
    images: [`url("${img.currentSrc}")`],
    delay: 0,
    release: () => {
      removeEventListener("resize", resized);
      old.remove();
    },
  });
}

/** Lays a sheet of plates over each host and takes it off when they have stopped.
    Returns false if nothing moves, as under reduced motion: then it ends at once. */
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
  /** The new picture. An <img> hangs out of its plate; the hero's background fills its own. */
  img: HTMLImageElement | undefined;
  look: string;
  plates: number;
  images: string[];
  place?: string;
  delay: number;
  /** Uncovers the new picture. */
  release: () => void;
}): boolean {
  // A live card may be leaning, which skews its outline: layout knows better there.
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
  running.add(end);
  const moves = sheets.flatMap((sheet) => sheet.getAnimations({ subtree: true }));
  // Rejects when cancelled: by a newer press, which has already ended it, or by CSS.
  Promise.all(moves.map((move) => move.finished)).then(end, () => running.has(end) && end());
  return moves.length > 0;
}
