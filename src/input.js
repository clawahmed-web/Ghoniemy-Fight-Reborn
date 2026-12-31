export class InputManager {
  constructor() {
    this.down = new Set();
    this.keyDown = event => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)) event.preventDefault();
      this.press(event.key);
    };
    this.keyUp = event => this.release(event.key);
    this.blur = () => this.clear();
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.blur);
  }
  press(key) { this.down.add(String(key).toLowerCase()); }
  release(key) { this.down.delete(String(key).toLowerCase()); }
  clear() { this.down.clear(); }
  isDown(key) { return this.down.has(String(key).toLowerCase()); }
}
