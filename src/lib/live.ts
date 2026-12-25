export function followPointer(): () => void {
  let card: HTMLElement | null = null;
  let restingBox = { left: 0, top: 0, width: 1, height: 1 };
  let at = { x: 0, y: 0 };
  let frame = 0;

  const share = (value: number) => Math.min(Math.max(value, 0), 1).toFixed(3);
  function draw() {
    frame = 0;
    card?.style.setProperty("--px", share((at.x - restingBox.left) / restingBox.width));
    card?.style.setProperty("--py", share((at.y - restingBox.top) / restingBox.height));
  }
  function leave() {
    card?.style.removeProperty("--px");
    card?.style.removeProperty("--py");
    card = null;
  }
  function move({ pointerType, target, pageX, pageY }: PointerEvent) {
    if (pointerType === "touch") return;
    const over = target instanceof Element ? target.closest<HTMLElement>(".live") : null;
    if (over !== card) {
      leave();
      card = over;
      if (!over) return;
      const { left, top, width, height } = over.getBoundingClientRect();
      restingBox = { left: left + scrollX, top: top + scrollY, width, height };
    }
    at = { x: pageX, y: pageY };
    if (card && !frame) frame = requestAnimationFrame(draw);
  }

  const listening = new AbortController();
  const options = { signal: listening.signal, passive: true };
  addEventListener("pointermove", move, options);
  document.documentElement.addEventListener("pointerleave", leave, options);
  return () => {
    listening.abort();
    cancelAnimationFrame(frame);
    leave();
  };
}
