export class Viewport {
  constructor({ logicalWidth = 960, logicalHeight = 540, maxDpr = 2 } = {}) {
    if (logicalWidth <= 0 || logicalHeight <= 0 || maxDpr <= 0) throw new RangeError("Viewport dimensions and maxDpr must be positive");
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.maxDpr = maxDpr;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.pixelWidth = logicalWidth;
    this.pixelHeight = logicalHeight;
  }

  resize(cssWidth, cssHeight, devicePixelRatio = 1) {
    if (!(cssWidth > 0) || !(cssHeight > 0)) return false;
    const dpr = Math.min(Math.max(devicePixelRatio || 1, 1), this.maxDpr);
    this.pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
    this.pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
    this.scale = Math.min(this.pixelWidth / this.logicalWidth, this.pixelHeight / this.logicalHeight);
    this.offsetX = (this.pixelWidth - this.logicalWidth * this.scale) / 2;
    this.offsetY = (this.pixelHeight - this.logicalHeight * this.scale) / 2;
    return true;
  }

  apply(ctx) {
    ctx.setTransform(this.scale, 0, 0, this.scale, this.offsetX, this.offsetY);
  }

  toLogical(clientX, clientY, rect) {
    if (!rect || rect.width <= 0 || rect.height <= 0 || this.scale <= 0) return null;
    const px = (clientX - rect.left) * (this.pixelWidth / rect.width);
    const py = (clientY - rect.top) * (this.pixelHeight / rect.height);
    const x = (px - this.offsetX) / this.scale;
    const y = (py - this.offsetY) / this.scale;
    if (x < 0 || y < 0 || x > this.logicalWidth || y > this.logicalHeight) return null;
    return { x, y };
  }
}
