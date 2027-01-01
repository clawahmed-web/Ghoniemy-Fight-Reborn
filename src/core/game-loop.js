export class GameLoop {
  constructor({ update, render, step = 1 / 60, maxFrame = 0.25, requestFrame = callback => globalThis.requestAnimationFrame(callback), cancelFrame = id => globalThis.cancelAnimationFrame(id) } = {}) {
    if (typeof update !== "function" || typeof render !== "function") throw new TypeError("GameLoop requires update and render callbacks");
    if (!(step > 0) || !(maxFrame >= step)) throw new RangeError("Invalid timing configuration");
    this.update = update;
    this.render = render;
    this.step = step;
    this.maxFrame = maxFrame;
    this.requestFrame = requestFrame;
    this.cancelFrame = cancelFrame;
    this.running = false;
    this.frameId = null;
    this.previous = null;
    this.accumulator = 0;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.previous = null;
    this.frameId = this.requestFrame(this.tick);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this.frameId !== null) this.cancelFrame(this.frameId);
    this.frameId = null;
    this.previous = null;
    this.accumulator = 0;
  }

  tick(timestamp) {
    if (!this.running) return;
    const now = timestamp / 1000;
    if (this.previous === null) this.previous = now;
    const elapsed = Math.min(Math.max(0, now - this.previous), this.maxFrame);
    this.previous = now;
    this.accumulator += elapsed;
    let updates = 0;
    while (this.accumulator >= this.step) {
      this.update(this.step);
      this.accumulator -= this.step;
      updates += 1;
    }
    this.render(this.accumulator / this.step);
    this.frameId = this.requestFrame(this.tick);
    return updates;
  }
}
