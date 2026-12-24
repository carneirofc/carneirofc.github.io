import { z } from "zod";
import { isPressing, turnPlate } from "@/lib/press";
import { themeSchema, type Edition } from "@/lib/theme";

// Places with more than one picture (PLACES in art.ts) turn through them, one
// panel at a time. This decides when; press.ts and press.css do the printing.

/** ms */
const TIMING = {
  /** From one change on the page to the next. */
  every: 9_000,
  /** A picture stays at least this long, counted from when its panel came into view. */
  keep: 14_000,
  /** The next file is fetched this long before its change, and at least `notice` before. */
  ahead: 2_500,
  notice: 1_000,
  /** After the page was paused, hidden or changing edition. */
  resume: 4_000,
  /** A file slower than this is given up. */
  patience: 10_000,
  look: 250,
};
/** The share of a panel, or of the window if that is smaller, that must be on screen. */
const IN_VIEW = 0.6;

const CLASS = { light: "edition-print", dark: "edition-night", comic: "edition-comic" } as const;
const PHONE = "(max-width: 719px)"; // as in plate.tsx

const connectionSchema = z.object({
  connection: z.object({ saveData: z.boolean().optional(), effectiveType: z.string().optional() }),
});

/** Save-Data or a 2G connection. Browsers without this API count as neither. */
function isSavingData(): boolean {
  const { data } = connectionSchema.safeParse(navigator);
  return !!data && (!!data.connection.saveData || /2g$/.test(data.connection.effectiveType ?? ""));
}

const isQuiet = () =>
  document.hidden ||
  document.documentElement.dataset.pictures === "paused" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  isPressing() ||
  isSavingData();

/** Points a <picture> at another picture's files, same edition and crops. */
function rename(picture: Element, from: string, to: string) {
  for (const file of picture.querySelectorAll("source, img")) {
    for (const name of ["srcset", "src"]) {
      const value = file.getAttribute(name);
      if (value) file.setAttribute(name, value.replace(`/art/${from}-`, `/art/${to}-`));
    }
  }
}

type Place = {
  plate: HTMLElement;
  panel: Element;
  /** The picture on show, then the others in the order they come. */
  queue: string[];
  /** When it came into view or last changed; undefined while out of view. */
  since: number | undefined;
};

/** The picture that is about to be shown. */
type Next = {
  place: Place;
  picture: HTMLPictureElement;
  edition: Edition;
  phone: boolean;
  asked: number;
  state: "loading" | "ready" | "failed";
};

const isPhone = () => matchMedia(PHONE).matches;
const editionNow = () => themeSchema.catch("light").parse(document.documentElement.dataset.theme);

/**
 * Starts turning the pictures of the page on screen; returns how to stop. Does
 * nothing, and sets no timer, on a page where no place has a second picture.
 */
export function turnPictures(): () => void {
  const places = [...document.querySelectorAll<HTMLElement>(".plate[data-pictures]")].map(
    (plate): Place => ({
      plate,
      panel: plate.closest(".panel") ?? plate,
      queue: plate.dataset.pictures?.split(" ") ?? [],
      since: undefined,
    }),
  );
  if (places.length === 0) return () => {};

  let changed = performance.now();
  let next: Next | undefined;

  // Where the pointer is: `:hover` misses it over a link that covers its neighbour's
  // panel (NextPage), and sticks after a tap.
  // Undefined until it first moves, null when there is none.
  let pointer: { x: number; y: number } | null | undefined;
  const listening = new AbortController();
  const options = { signal: listening.signal, passive: true, capture: true };
  const at = (event: PointerEvent) => (pointer = { x: event.clientX, y: event.clientY });
  addEventListener("pointermove", at, options);
  addEventListener("pointerdown", at, options);
  const lifted = (event: PointerEvent) => event.pointerType === "touch" && (pointer = null);
  addEventListener("pointerup", lifted, options);
  addEventListener("pointercancel", lifted, options);
  document.documentElement.addEventListener("pointerleave", () => (pointer = null), {
    signal: listening.signal,
  });

  function isInUse({ panel }: Place): boolean {
    if (panel.matches(":focus-within")) return true;
    if (pointer === undefined) return panel.matches(":hover");
    if (pointer === null) return false;
    const box = panel.getBoundingClientRect();
    const { x, y } = pointer;
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }

  function isInView({ plate }: Place): boolean {
    const box = plate.getBoundingClientRect();
    const seen = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
    return seen > 0 && seen >= IN_VIEW * Math.min(box.height, innerHeight);
  }

  function load(place: Place) {
    const edition = editionNow();
    const old = place.plate.querySelector<HTMLPictureElement>(`.${CLASS[edition]}`);
    const [from, to] = place.queue;
    if (!old || !from || !to) return;
    const picture = document.importNode(old, true);
    const img = picture.querySelector("img");
    if (!img) return;
    // Off the page an eager image loads just the file this edition and crop need.
    img.loading = "eager";
    img.fetchPriority = "low";
    rename(picture, from, to);
    const asked = performance.now();
    const loading: Next = { place, picture, edition, phone: isPhone(), asked, state: "loading" };
    next = loading;
    img.decode().then(
      () => (loading.state = "ready"),
      () => (loading.state = "failed"),
    );
  }

  function show({ place, picture, edition }: Next) {
    const [from, to] = place.queue;
    if (!from || !to) return;
    // The other editions follow, unseen: lazy and hidden, they load nothing.
    for (const other of place.plate.querySelectorAll(`picture:not(.${CLASS[edition]})`)) {
      other.querySelector("img")?.setAttribute("loading", "lazy"); // the picker may have warmed it up
      rename(other, from, to);
    }
    turnPlate(place.plate, picture, edition);
    picture.querySelector("img")?.setAttribute("loading", "lazy");
    place.queue.push(...place.queue.splice(0, 1));
  }

  function look() {
    const now = performance.now();
    for (const place of places) place.since = isInView(place) ? (place.since ?? now) : undefined;
    if (isQuiet()) {
      // Not while our own change runs: that one counts from its start.
      if (now - changed > TIMING.resume) changed = now - TIMING.every + TIMING.resume;
      next = undefined;
      return;
    }
    const isFree = (place: Place, lead: number) =>
      place.queue.length > 1 &&
      place.since !== undefined &&
      now >= place.since + TIMING.keep - lead &&
      !isInUse(place) &&
      !place.plate.querySelector(".held"); // an edition's art still on its way

    if (next) {
      const { place, state, asked } = next;
      const isStale = editionNow() !== next.edition || isPhone() !== next.phone;
      if (state === "failed" && !isStale) {
        place.queue.splice(1, 1); // out for this visit
        next = undefined;
      } else if (now - asked > TIMING.patience && state === "loading") {
        place.queue.push(...place.queue.splice(1, 1));
        place.since = now; // the others first
        next = undefined;
      } else if (isStale || !isFree(place, TIMING.ahead)) {
        next = undefined;
      } else if (
        state === "ready" &&
        isFree(place, 0) &&
        now >= changed + TIMING.every &&
        now >= asked + TIMING.notice
      ) {
        show(next);
        next = undefined;
        changed = place.since = now;
      }
    }
    if (!next && now >= changed + TIMING.every - TIMING.ahead) {
      // The one that has waited longest; the first time, any of them.
      const [longest] = places
        .filter((place) => isFree(place, TIMING.ahead))
        .map((place) => ({ place, order: (place.since ?? now) + Math.random() * 1_000 }))
        .sort((a, b) => a.order - b.order);
      if (longest) load(longest.place);
    }
  }

  const timer = setInterval(look, TIMING.look);
  return () => {
    clearInterval(timer);
    listening.abort();
  };
}
