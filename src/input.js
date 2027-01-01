export class InputManager {
  constructor() {
    this.sources = new Map();
    this.keyDown = event => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)) event.preventDefault();
      this.press(event.key, "keyboard");
    };
    this.keyUp = event => this.release(event.key, "keyboard");
    this.blur = () => this.clearSource("keyboard");
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.blur);
  }
  press(key, source = "keyboard") {
    const normalized = String(key).toLowerCase();
    const owners = this.sources.get(normalized) ?? new Set();
    owners.add(String(source));
    this.sources.set(normalized, owners);
  }
  release(key, source = "keyboard") {
    const normalized = String(key).toLowerCase();
    const owners = this.sources.get(normalized);
    if (!owners) return;
    owners.delete(String(source));
    if (owners.size === 0) this.sources.delete(normalized);
  }
  clearSource(source) {
    const owner = String(source);
    for (const [key, owners] of this.sources) {
      owners.delete(owner);
      if (owners.size === 0) this.sources.delete(key);
    }
  }
  clear() { this.sources.clear(); }
  isDown(key) { return this.sources.has(String(key).toLowerCase()); }
}
