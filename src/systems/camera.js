const finite = value => Number.isFinite(value);

export class Camera2D {
  constructor({ width = 960, height = 540 } = {}) {
    if (!finite(width) || !finite(height) || width <= 0 || height <= 0) {
      throw new RangeError("Camera dimensions must be finite positive numbers");
    }
    this.x = 0;
    this.y = 0;
    this.width = width;
    this.height = height;
    this.zoom = 1;
    this.bounds = null;
  }

  follow(x, y, smoothing = 0.08) {
    if (![x, y, smoothing].every(finite) || smoothing < 0 || smoothing > 1) {
      throw new RangeError("Camera target must be finite and smoothing must be between 0 and 1");
    }
    this.x += (x - this.x) * smoothing;
    this.y += (y - this.y) * smoothing;
    this.clamp();
  }

  setBounds(bounds) {
    if (bounds === null) {
      this.bounds = null;
      return;
    }
    if (!bounds || ![bounds.left, bounds.top, bounds.right, bounds.bottom].every(finite)
      || bounds.right < bounds.left || bounds.bottom < bounds.top) {
      throw new RangeError("Camera bounds must be finite and ordered");
    }
    this.bounds = { left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom };
    this.clamp();
  }

  clamp() {
    if (!this.bounds) return;
    const maxX = Math.max(this.bounds.left, this.bounds.right - this.width);
    const maxY = Math.max(this.bounds.top, this.bounds.bottom - this.height);
    this.x = Math.max(this.bounds.left, Math.min(this.x, maxX));
    this.y = Math.max(this.bounds.top, Math.min(this.y, maxY));
  }

  apply(ctx) {
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-Math.round(this.x), -Math.round(this.y));
  }
}
