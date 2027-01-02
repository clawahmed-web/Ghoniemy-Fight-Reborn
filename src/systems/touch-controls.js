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
    const down = event => {
      event.preventDefault?.();
      if (event.pointerId !== undefined) {
        try { button.setPointerCapture?.(event.pointerId); } catch {}
        let pointers = active.get(button);
        if (!pointers) {
          pointers = new Set();
          active.set(button, pointers);
        }
        pointers.add(event.pointerId);
      }
      input.press(key);
      button.classList?.add("is-pressed");
      button.setAttribute?.("aria-pressed", "true");
    };
    const up = event => {
      event.preventDefault?.();
      const pointers = active.get(button);
      if (event.pointerId !== undefined && pointers) {
        if (!pointers.has(event.pointerId)) return;
        pointers.delete(event.pointerId);
        if (pointers.size > 0) return;
      }
      active.delete(button);
      input.release(key);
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
      active.delete(button);
      input.release(key);
      button.classList?.remove("is-pressed");
      button.setAttribute?.("aria-pressed", "false");
    });
  }
  const cleanup = () => cleanups.forEach(run => run());
  cleanup.reset = () => {
    for (const button of buttons) {
      const key = button.dataset.gameKey;
      if (!key) continue;
      active.delete(button);
      input.release(key);
      button.classList?.remove("is-pressed");
      button.setAttribute?.("aria-pressed", "false");
    }
  };
  return cleanup;
}
