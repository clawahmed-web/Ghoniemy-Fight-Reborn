import { GAME_CONFIG } from "./config.js";

const finite = value => Number.isFinite(value);

export class Stage {
  constructor() {
    this.name = GAME_CONFIG.stage.name;
    this.groundY = GAME_CONFIG.stage.groundY;
    this.layers = [];
  }

  addImageLayer({ id, image, depth = 0, y = 0, scale = 1, opacity = 1 }) {
    if (typeof id !== "string" || !id.trim()) throw new TypeError("Layer id is required");
    if (!image || !(image.width > 0) || !(image.height > 0)) throw new TypeError("Decoded image with positive dimensions required");
    if (![depth, y, scale, opacity].every(finite) || scale <= 0 || opacity < 0 || opacity > 1) {
      throw new RangeError("Layer depth, y, scale and opacity must be finite; scale must be positive and opacity between 0 and 1");
    }
    if (this.layers.some(layer => layer.id === id)) throw new Error(`Duplicate stage layer: ${id}`);
    const layer = { id, image, depth, y, scale, opacity };
    this.layers.push(layer);
    this.layers.sort((a, b) => a.depth - b.depth);
    return layer;
  }

  removeImageLayer(id) {
    const index = this.layers.findIndex(layer => layer.id === id);
    if (index < 0) return false;
    this.layers.splice(index, 1);
    return true;
  }

  draw(ctx, width, height, cameraX = 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#18263d");
    sky.addColorStop(.6, "#26334a");
    sky.addColorStop(1, "#111a29");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    if (this.layers.length) {
      for (const layer of this.layers) {
        const tileWidth = layer.image.width * layer.scale;
        const tileHeight = layer.image.height * layer.scale;
        const offset = -((cameraX * layer.depth) % tileWidth);
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        for (let x = offset - tileWidth; x < width; x += tileWidth) {
          ctx.drawImage(layer.image, x, layer.y, tileWidth, tileHeight);
        }
        ctx.restore();
      }
      return;
    }

    const horizon = this.groundY / GAME_CONFIG.render.logicalHeight * height;
    const glow = ctx.createRadialGradient(width * .5, height * .4, 10, width * .5, height * .4, width * .65);
    glow.addColorStop(0, "#dcb26822");
    glow.addColorStop(1, "#dcb26800");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#182333";
    ctx.fillRect(0, horizon, width, height - horizon);
    ctx.fillStyle = "#e8bd6266";
    ctx.fillRect(0, horizon, width, 2);
    const floor = ctx.createLinearGradient(0, horizon, 0, height);
    floor.addColorStop(0, "#263448");
    floor.addColorStop(1, "#101824");
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizon + 2, width, height - horizon - 2);
  }
}
