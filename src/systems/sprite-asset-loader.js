import { validateSpriteAnimation } from "./sprite-animation.js";

const SAFE_ASSET_PATH = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./-]+$/;

function isSafeAssetPath(path) {
  return typeof path === "string" && SAFE_ASSET_PATH.test(path) && !path.split("/").some(segment => segment === "." || segment === "..");
}

export async function loadCharacterSpriteSheets(manifest, registry, options = {}) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw new TypeError("Asset manifest is required");
  if (!registry || typeof registry.registerSpriteSheet !== "function") throw new TypeError("Asset registry is required");
  const imageFactory = options.imageFactory ?? (() => new Image());
  const baseUrl = options.baseUrl ?? "./";
  const report = { loaded: [], failed: [], skipped: [] };
  const characters = manifest.characters ?? {};
  if (!characters || typeof characters !== "object" || Array.isArray(characters)) throw new TypeError("Manifest characters must be an object");

  for (const [id, entry] of Object.entries(characters)) {
    if (!id || !entry || typeof entry !== "object" || Array.isArray(entry) || !entry.animations || typeof entry.animations !== "object" || Array.isArray(entry.animations)) {
      report.failed.push({ id, reason: "Invalid character entry or animations map" });
      continue;
    }
    const grouped = new Map();
    if (!Object.keys(entry.animations).length) {
      report.skipped.push({ id, reason: "No animation clips configured" });
      continue;
    }
    for (const [name, rawDefinition] of Object.entries(entry.animations)) {
      const src = rawDefinition?.src ?? entry.src;
      if (!isSafeAssetPath(src)) {
        report.failed.push({ id, animation: name, reason: "Sprite src must be a safe relative asset path" });
        continue;
      }
      try {
        const { src: ignoredSrc, ...definition } = rawDefinition;
        const clip = validateSpriteAnimation(definition);
        const list = grouped.get(src) ?? [];
        list.push({ name, clip });
        grouped.set(src, list);
      } catch (error) {
        report.failed.push({ id, animation: name, src, reason: error?.message ?? "Invalid animation definition" });
      }
    }

    for (const [src, clips] of grouped) {
      try {
        const image = imageFactory();
        if (!image) throw new Error("Image factory returned no image");
        image.decoding = "async";
        image.src = new URL(src, baseUrl).href;
        if (typeof image.decode === "function") await image.decode();
        else await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error("Image failed to load"));
        });
        if (!Number.isFinite(image.naturalWidth) || !Number.isFinite(image.naturalHeight) || image.naturalWidth <= 0 || image.naturalHeight <= 0) {
          throw new Error("Decoded sprite sheet has no dimensions");
        }
        const valid = [];
        for (const { name, clip } of clips) {
          const requiredWidth = clip.columns * clip.frameWidth;
          const requiredHeight = Math.ceil(clip.frameCount / clip.columns) * clip.frameHeight;
          if (requiredWidth > image.naturalWidth || requiredHeight > image.naturalHeight) {
            report.failed.push({ id, animation: name, src, reason: "Animation frames exceed sprite sheet dimensions" });
            continue;
          }
          registry.registerSpriteSheet(id, image, { [name]: clip });
          valid.push(name);
        }
        if (valid.length) report.loaded.push({ id, src, clips: valid });
        else report.skipped.push({ id, src, reason: "No valid animation clips" });
      } catch (error) {
        report.failed.push({ id, src, reason: error?.message ?? "Unknown image loading error" });
      }
    }
  }
  return report;
}

export async function loadSpriteManifest(url, registry, options = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error(`Sprite manifest request failed: ${response.status}`);
  const manifest = await response.json();
  const baseUrl = options.baseUrl ?? new URL(".", new URL(url, globalThis.location?.href ?? "http://localhost/")).href;
  return loadCharacterSpriteSheets(manifest, registry, { ...options, baseUrl });
}
