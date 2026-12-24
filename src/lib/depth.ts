import type { DepthScene } from "@/lib/depth-art";

/** File-name parts per `data-theme`. An edition not listed here is its own name, in WebP. */
const EDITIONS: Record<string, readonly [name: string, ext: string]> = {
  dark: ["night", "avif"],
  light: ["print", "webp"],
};
const STILL = "(prefers-reduced-motion: reduce), (forced-colors: active)";
/** The camera is a critically damped spring: heavy, and it never overshoots. */
const SPRING = 4.2;
const ARRIVAL = 6500;
const INK = "#0b0910";

/** Repeatable scatter, 0 to 1. */
const scatter = (i: number) => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1;

/** Snow and embers on their own small canvas; every flake's place follows from the time alone. */
function weather(near: boolean, night: boolean) {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  const bulk = near ? 1.3 : 0.7;
  let width = 0;
  let height = 0;
  let scale = 0;
  function flake(rx: number, ry: number) {
    pen?.beginPath();
    pen?.ellipse(0, 0, rx, ry, 0, 0, 7);
    pen?.fill();
  }
  function draw(seconds: number, size: DOMRect, left: number, top: number) {
    if (!pen) return;
    if (width !== size.width || height !== size.height) {
      scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = (width = size.width) * scale;
      canvas.height = (height = size.height) * scale;
    }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    const count = Math.min(width, 1600) / (near ? 150 : 50);
    for (let i = 0; i < count; i++) {
      const n = i * 5 + (near ? 500 : 0);
      const ember = i % 4 === 3;
      const pace = (near ? 58 : 32) * (0.7 + 0.6 * scatter(n));
      const run = height + 60;
      const fallen = (seconds * pace + scatter(n + 1) * run) % run;
      const lap = Math.floor((seconds * pace + scatter(n + 1) * run) / run);
      const sway = 14 * Math.sin(seconds * 0.6 + i * 2.1);
      const x = scatter(n + 2 + lap * 0.37) * (width + 200) - 200 + fallen * 0.42 + sway;
      const y = ember ? height + 30 - fallen : fallen - 30;
      const grain = bulk * (0.7 + 0.7 * scatter(n + 3));
      const wide = grain * 3;
      const long = grain * (ember ? 3 : 7);
      pen.setTransform(scale, 0, 0, scale, (x + left) * scale, (y + top) * scale);
      pen.rotate(ember ? seconds * 0.8 + i : -0.85 + 0.25 * Math.sin(seconds * 0.5 + i));
      if (!night) {
        // Scraps of paper and flecks of ash.
        pen.fillStyle = ember ? INK : "#fff";
        flake(wide / 2, long / 2);
      } else if (ember) {
        const fade = Math.sin((Math.PI * fallen) / run);
        pen.fillStyle = `rgb(255 96 24 / ${0.2 * fade})`;
        flake(wide, wide);
        pen.fillStyle = `rgb(255 150 70 / ${fade})`;
        flake(wide / 2.4, wide / 2.4);
      } else {
        // Three thin coats: soft at the rim, like the painted snow.
        pen.fillStyle = `rgb(178 196 212 / ${near ? 0.15 : 0.22})`;
        for (const coat of [0.65, 0.5, 0.35]) flake(wide * coat, long * coat);
      }
    }
  }
  return { canvas, draw, depth: near ? 1.6 : 0.1 };
}

/**
 * Moves a picture's cut layers like a paper theatre behind its panel. The panel
 * is the plane at depth 0; `root` holds three planes: behind her, her, the air
 * in front. Nothing is loaded or shown until the still picture is up, and a
 * file that fails to load leaves the still picture alone.
 */
export function playDepth(root: HTMLElement, scene: DepthScene): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  const still = window.matchMedia(STILL);
  const [behind, front, before] = Array.from(root.children);
  let layers: { el: HTMLElement; depth: number; move: string }[] = [];
  let air: ReturnType<typeof weather>[] = [];
  let shown = "";
  let load = 0;
  let onScreen = false;
  let travel = 0;
  let snap = 1;
  let frame = 0;
  let last = 0;
  let born = 0;
  const pointer = { x: 0, y: 0 };
  const eye = { x: 0, y: 0, vx: 0, vy: 0 };

  /** Runs while the picture is on screen; the browser stops it in a hidden tab. */
  function step(now: number) {
    const dt = Math.min(now - last, 40) / 1000;
    last = now;
    const arriving = Math.min((now - born) / ARRIVAL, 1);
    const drift = 0.75 * Math.sin(Math.PI * arriving) ** 2;
    const box = root.getBoundingClientRect();
    const scrolled = Math.min(Math.max(-box.top / box.height, 0), 1);
    const dx = Math.max(-1, Math.min(1, pointer.x - drift + 0.5 * scrolled)) - eye.x;
    const dy = 0.4 * pointer.y + scrolled - eye.y;
    eye.vx += (dx * SPRING - 2 * eye.vx) * SPRING * dt;
    eye.vy += (dy * SPRING - 2 * eye.vy) * SPRING * dt;
    eye.x += eye.vx * dt;
    eye.y += eye.vy * dt;
    const place = (v: number) => Math.round(v * snap) / snap;
    for (const layer of layers) {
      const reach = -layer.depth * travel;
      const move = `translate3d(${place(eye.x * reach)}px,${place(eye.y * reach)}px,0)`;
      if (move !== layer.move) layer.el.style.transform = layer.move = move;
    }
    for (const { draw, depth } of air) {
      draw(now / 1000, box, -eye.x * depth * travel, -eye.y * depth * travel);
    }
    frame = requestAnimationFrame(step);
  }
  function wake() {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = onScreen && layers.length > 0 ? requestAnimationFrame(step) : 0;
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    layers = [];
    air = [];
    shown = "";
    load++; // whatever is still loading arrives too late
    delete root.dataset.live;
    for (const plane of [behind, front, before]) plane?.replaceChildren();
  }

  async function show() {
    const theme = document.documentElement.dataset.theme ?? "light";
    const crop = still.matches
      ? undefined
      : scene.crops.find(({ media }) => window.matchMedia(media).matches);
    const wanted = crop?.boxes ? theme + crop.suffix : "";
    if (wanted === shown) return;
    clear();
    if (!crop?.boxes || !onScreen) return;
    shown = wanted;
    const current = load;
    const { boxes, suffix } = crop;
    const [edition, ext] = EDITIONS[theme] ?? [theme, "webp"];
    const cuts = scene.layers.map((layer, i) => {
      const img = new Image();
      const [left, top, width, height] = boxes[i];
      img.alt = "";
      img.decoding = "sync";
      img.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
      img.src = `/art/${scene.name}-${layer.name}-${edition}${suffix}.${ext}`;
      return { el: img, depth: layer.depth, front: layer.front, move: "" };
    });
    try {
      await Promise.all(cuts.map(({ el }) => el.decode()));
    } catch {
      return;
    }
    if (load !== current) return;
    for (const cut of cuts) (cut.front ? front : behind).append(cut.el);
    air = [weather(false, theme === "dark"), weather(true, theme === "dark")];
    behind.append(air[0].canvas);
    before.append(air[1].canvas);
    layers = cuts;
    travel = crop.travel;
    // Halftone dots shimmer between device pixels; only the painting moves freely.
    snap = theme === "dark" ? 50 : window.devicePixelRatio;
    eye.x = eye.y = eye.vx = eye.vy = 0;
    born ||= performance.now(); // one arrival per visit, not per edition
    root.dataset.live = "";
    wake();
  }

  const refresh = () => void show();
  const sight = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    refresh();
    wake();
  });
  const start = () => sight.observe(root);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { signal, once: true });

  const edition = new MutationObserver(refresh);
  edition.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  still.addEventListener("change", refresh, { signal });
  window.addEventListener("resize", refresh, { signal });
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { signal, passive: true },
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      pointer.x = pointer.y = 0;
    },
    { signal },
  );

  return () => {
    listening.abort();
    sight.disconnect();
    edition.disconnect();
    clear();
  };
}
