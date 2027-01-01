export function bindTouchControls(input, root) {
  if (!input || typeof input.press !== "function" || typeof input.release !== "function" ||
      !root || typeof root.querySelectorAll !== "function") {
    throw new TypeError("Input manager and touch control root are required");
  }
  const buttons = [...root.querySelectorAll("[data-game-key]")];
  const active = new Map();
  const cleanups = [];
  for (const button of buttons) {
    const key = button.dataset.gameKey;
    if (!key) continue;
    const pointers = new Set();
    const down = event => {
      event.preventDefault?.();
      const pointerId = event.pointerId;
      if (pointerId !== undefined) {
        if (pointers.has(pointerId)) return;
        pointers.add(pointerId);
        try { button.setPointerCapture?.(pointerId); } catch {}
        active.set(button, pointers);
      } else if (pointers.size > 0) {
        return;
      }
      input.press(key, "touch");
      button.classList?.add("is-pressed");
      button.setAttribute?.("aria-pressed", "true");
    };
    const up = event => {
      event.preventDefault?.();
      const pointerId = event.pointerId;
      if (pointerId !== undefined) {
        if (!pointers.has(pointerId)) return;
        pointers.delete(pointerId);
        if (pointers.size > 0) return;
      } else if (pointers.size > 0) {
        return;
      }
      active.delete(button);
      input.release(key, "touch");
      button.classList?.remove("is-pressed");
      button.setAttribute?.("aria-pressed", "false");
    };
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
    button.addEventListener("lostpointercapture", up);
    cleanups.push(() => {
      button.removeEventListener("pointerdown", down);
      button.removeEventListener("pointerup", up);
      button.removeEventListener("pointercancel", up);
      button.removeEventListener("lostpointercapture", up);
      pointers.clear();
      active.delete(button);
      input.release(key, "touch");
    });
  }
  return () => cleanups.forEach(cleanup => cleanup());
}
