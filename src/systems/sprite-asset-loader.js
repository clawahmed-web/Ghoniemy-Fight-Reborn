import { validateSpriteAnimation } from "./sprite-animation.js";

const SAFE_ASSET_PATH = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./-]+$/;
function isSafeAssetPath(path) {
  return typeof path === "string" && SAFE_ASSET_PATH.test(path) && !path.split("/").some(segment => segment === "." || segment === "..");
}
async function decodeImage(src, imageFactory, baseUrl) {
  if (!isSafeAssetPath(src)) throw new Error("Sprite frame must use a safe relative asset path");
  const image = imageFactory();
  if (!image) throw new Error("Image factory returned no image");
  image.decoding = "async";
  image.src = new URL(src, baseUrl).href;
  if (typeof image.decode === "function") await image.decode();
  else await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("Image failed to load"));
  });
  if (!(image.naturalWidth > 0) || !(image.naturalHeight > 0)) throw new Error("Decoded sprite frame has no dimensions");
  return image;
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
      report.failed.push({ id, reason: "Invalid character entry or animations map" }); continue;
    }
    for (const [name, raw] of Object.entries(entry.animations)) {
      try {
        const { src, frames, ...definition } = raw ?? {};
        const clip = validateSpriteAnimation(definition);
        if (Array.isArray(frames)) {
          if (frames.length !== clip.frameCount || !frames.every(isSafeAssetPath)) throw new Error("Frame sequence must contain one safe path per frame");
          const images = await Promise.all(frames.map(path => decodeImage(path, imageFactory, baseUrl)));
          registry.registerSpriteSheet(id, images, { [name]: clip });
          report.loaded.push({ id, clips: [name], frames: images.length });
        } else {
          const image = await decodeImage(src, imageFactory, baseUrl);
          const requiredWidth = clip.columns * clip.frameWidth;
          const requiredHeight = Math.ceil(clip.frameCount / clip.columns) * clip.frameHeight;
          if (requiredWidth > image.naturalWidth || requiredHeight > image.naturalHeight) throw new Error("Animation frames exceed sprite sheet dimensions");
          registry.registerSpriteSheet(id, image, { [name]: clip });
          report.loaded.push({ id, src, clips: [name] });
        }
      } catch (error) {
        report.failed.push({ id, animation: name, reason: error?.message ?? "Unknown image loading error" });
      }
    }
    if (!Object.keys(entry.animations).length) report.skipped.push({ id, reason: "No animation clips configured" });
  }
  return report;
}
export async function loadSpriteManifest(url, registry, options = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error(`Sprite manifest request failed: ${response.status}`);
  const manifest = await response.json();
  const manifestUrl = new URL(url, globalThis.location?.href ?? "http://localhost/");
  // Frame paths in the manifest are repository-root-relative, not relative to src/systems/.
  const baseUrl = options.baseUrl ?? new URL("../../", manifestUrl).href;
  return loadCharacterSpriteSheets(manifest, registry, { ...options, baseUrl });
}
