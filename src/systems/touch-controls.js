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
        active.set(button, event.pointerId);
      }
      input.press(key, "touch");
      button.classList?.add("is-pressed");
      button.setAttribute?.("aria-pressed", "true");
    };
    const up = event => {
      event.preventDefault?.();
      if (active.has(button) && event.pointerId !== undefined && active.get(button) !== event.pointerId) return;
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
      input.release(key, "touch");
    });
  }
  return () => cleanups.forEach(cleanup => cleanup());
}
