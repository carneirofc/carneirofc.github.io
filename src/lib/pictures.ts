import { z } from "zod";
import { isPressing } from "@/lib/press";
import { themeSchema } from "@/lib/theme";

const TIMING = {
  every: 9_000,
  keep: 14_000,
  resume: 4_000,
  look: 250,
};
const IN_VIEW = 0.6;
const PULL = 6;
const FAR = 0.3;

const connectionSchema = z.object({
  connection: z.object({ saveData: z.boolean().optional(), effectiveType: z.string().optional() }),
});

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

function rename(picture: Element, from: string, to: string) {
  for (const file of picture.querySelectorAll("source, img")) {
    for (const name of ["srcset", "src"]) {
      const value = file.getAttribute(name);
      if (value) file.setAttribute(name, value.replace(`/art/${from}-`, `/art/${to}-`));
    }
  }
}

const CLASS = { light: "edition-print", dark: "edition-night", comic: "edition-comic" } as const;
const editionNow = () => themeSchema.catch("light").parse(document.documentElement.dataset.theme);

type Place = {
  plate: HTMLElement;
  panel: Element;
  over: HTMLElement;
  seam: HTMLElement;
  handle: HTMLButtonElement;
  isTurned: boolean;
  isTheirs: boolean;
  since: number | undefined;
};

type Turn = { place: Place; due: number };

function addPlace(plate: HTMLElement, label: string): Place {
  const over = document.createElement("div");
  over.className = "overplate";
  const seam = document.createElement("div");
  seam.className = "seam";
  const handle = document.createElement("button");
  handle.type = "button";
  handle.className = "picture-pull";
  handle.ariaLabel = label;
  handle.ariaPressed = "false";
  const panel = plate.closest(".panel") ?? plate;
  plate.classList.add("two-up");
  plate.append(over, seam);
  panel.append(handle);
  return {
    plate,
    panel,
    over,
    seam,
    handle,
    isTurned: false,
    isTheirs: false,
    since: undefined,
  };
}

function remove({ plate, over, seam, handle }: Place) {
  for (const element of [over, seam, handle]) element.remove();
  plate.classList.remove("two-up", "turned", "counting", "pulled");
  plate.style.removeProperty("--g");
}

function fill({ plate, over }: Place) {
  const [from, to] = plate.dataset.pictures?.split(" ") ?? [];
  if (over.childElementCount > 0 || !from || !to) return;
  for (const first of plate.querySelectorAll(":scope > picture")) {
    const second = document.importNode(first, true);
    second.classList.remove("held");
    second.querySelector("img")?.setAttribute("fetchpriority", "low");
    rename(second, from, to);
    over.append(second);
  }
}

const shown = ({ over }: Place) =>
  over.querySelector<HTMLImageElement>(`.${CLASS[editionNow()]} img`);
const isReady = (place: Place) => {
  const img = shown(place);
  return !!img && img.complete && img.naturalWidth > 0;
};

function turnTo(place: Place, isTurned: boolean) {
  place.isTurned = isTurned;
  place.handle.ariaPressed = String(isTurned);
  for (const element of [place.plate, place.handle]) {
    element.classList.remove("pulled");
    element.style.removeProperty("--g");
    element.classList.toggle("turned", isTurned);
  }
}

export function turnPictures(label: string): () => void {
  let places = [...document.querySelectorAll<HTMLElement>(".plate[data-pictures]")].map((plate) =>
    addPlace(plate, label),
  );
  if (places.length === 0) return () => {};

  let changed = performance.now();
  let turn: Turn | undefined;

  let pointer: { x: number; y: number } | null | undefined;
  const listening = new AbortController();
  const { signal } = listening;
  const options = { signal, passive: true, capture: true };
  const at = (event: PointerEvent) => (pointer = { x: event.clientX, y: event.clientY });
  addEventListener("pointermove", at, options);
  addEventListener("pointerdown", at, options);
  const lifted = (event: PointerEvent) => event.pointerType === "touch" && (pointer = null);
  addEventListener("pointerup", lifted, options);
  addEventListener("pointercancel", lifted, options);
  document.documentElement.addEventListener("pointerleave", () => (pointer = null), { signal });

  function announce(coming: Turn | undefined) {
    if (coming?.place === turn?.place && Math.abs((coming?.due ?? 0) - (turn?.due ?? 0)) < 50) {
      return;
    }
    turn?.place.plate.classList.remove("counting");
    turn = coming;
    if (!coming) return;
    const { plate } = coming.place;
    plate.style.setProperty("--wait", `${Math.max(coming.due - performance.now(), 0)}ms`);
    plate.classList.add("counting");
  }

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

  function look() {
    const now = performance.now();
    for (const place of places) place.since = isInView(place) ? (place.since ?? now) : undefined;
    if (isQuiet()) {
      changed = Math.max(changed, now - TIMING.every + TIMING.resume);
      announce(undefined);
      return;
    }
    if (turn && now >= turn.due && isReady(turn.place) && !isInUse(turn.place)) {
      const { place } = turn;
      announce(undefined);
      turnTo(place, !place.isTurned);
      changed = place.since = now;
    }
    const waiting = places.filter(
      (place) => !place.isTheirs && place.since !== undefined && isReady(place) && !isInUse(place),
    );
    const [longest] = waiting
      .map((place) => ({ place, order: (place.since ?? now) + Math.random() * 1_000 }))
      .sort((a, b) => a.order - b.order);
    const place = turn && waiting.includes(turn.place) ? turn.place : longest?.place;
    announce(
      place && {
        place,
        due: Math.max(changed + TIMING.every, (place.since ?? now) + TIMING.keep),
      },
    );
  }

  function take(place: Place) {
    place.isTheirs = true;
    if (turn?.place === place) announce(undefined);
    changed = performance.now();
  }

  function answer(place: Place) {
    const { plate, handle } = place;
    let start: number | undefined;
    let wasPulled = false;

    const pull = (event: PointerEvent) => {
      if (start === undefined) return;
      if (!wasPulled && Math.abs(event.clientX - start) < PULL) return;
      if (!wasPulled) take(place);
      wasPulled = true;
      const box = plate.getBoundingClientRect();
      const x = Math.min(Math.max(event.clientX - box.left, 0), box.width);
      for (const element of [plate, handle]) {
        element.classList.add("pulled");
        element.style.setProperty("--g", `${x}px`);
      }
    };
    const release = (event: PointerEvent) => {
      if (start !== undefined && wasPulled) {
        const box = plate.getBoundingClientRect();
        const share = (event.clientX - box.left) / box.width;
        const isTurned = event.type === "pointercancel" ? place.isTurned : undefined;
        turnTo(place, isTurned ?? (place.isTurned ? share < FAR : share < 1 - FAR));
      }
      start = undefined;
    };
    handle.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0) return;
        start = event.clientX;
        wasPulled = false;
        handle.setPointerCapture(event.pointerId);
      },
      { signal },
    );
    handle.addEventListener("pointermove", pull, { signal });
    handle.addEventListener("pointerup", release, { signal });
    handle.addEventListener("pointercancel", release, { signal });
    handle.addEventListener(
      "click",
      (event) => {
        if (wasPulled && event.detail > 0) return;
        take(place);
        turnTo(place, !place.isTurned);
      },
      { signal },
    );
    handle.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        take(place);
        turnTo(place, event.key === "ArrowLeft");
      },
      { signal },
    );
  }

  const measured = new ResizeObserver(() => {
    for (const { plate, handle, panel } of places) {
      let [left, top] = [0, 0];
      let box: Element | null = plate;
      while (box instanceof HTMLElement && box !== panel) {
        left += box.offsetLeft;
        top += box.offsetTop;
        box = box.offsetParent;
      }
      Object.assign(handle.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${plate.offsetWidth}px`,
        height: `${plate.offsetHeight}px`,
      });
    }
  });

  for (const place of places) {
    const { plate, over, handle } = place;
    if (isSavingData()) {
      for (const name of ["pointerenter", "focus"]) {
        handle.addEventListener(name, () => fill(place), { signal, once: true });
      }
    } else fill(place);
    over.addEventListener(
      "error",
      () => {
        if (turn?.place === place) announce(undefined);
        remove(place);
        places = places.filter((other) => other !== place);
      },
      { signal, capture: true },
    );
    answer(place);
    measured.observe(plate);
  }

  const timer = setInterval(look, TIMING.look);
  return () => {
    clearInterval(timer);
    listening.abort();
    measured.disconnect();
    places.forEach(remove);
  };
}
