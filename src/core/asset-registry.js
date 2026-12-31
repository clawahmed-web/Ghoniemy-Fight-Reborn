export class AssetRegistry {
  constructor(manifest = {}) {
    this.manifest = structuredClone(manifest);
    this.images = new Map();
    this.spriteSheets = new Map();
  }

  async loadImage(key, url) {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
    await image.decode();
    this.images.set(key, image);
    return image;
  }

  getImage(key) {
    return this.images.get(key) ?? null;
  }

  setManifestEntry(group, id, data) {
    this.manifest[group] ??= {};
    this.manifest[group][id] = { ...data };
  }

  registerSpriteSheet(key, image, animations) {
    if (typeof key !== "string" || !key) throw new TypeError("Sprite sheet key is required");
    if (!image) throw new TypeError("Sprite sheet image is required");
    if (!animations || typeof animations !== "object" || !Object.keys(animations).length) {
      throw new TypeError("At least one animation definition is required");
    }
    const clips = this.spriteSheets.get(key) ?? new Map();
    for (const [name, definition] of Object.entries(animations)) {
      clips.set(name, { image, definition: structuredClone(definition) });
    }
    this.spriteSheets.set(key, clips);
    return clips;
  }

  getSpriteSheet(key, animation = "idle") {
    const clip = this.spriteSheets.get(key)?.get(animation);
    return clip ? { image: clip.image, definition: clip.definition } : null;
  }
}
