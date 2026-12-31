const SAFE_ASSET_PATH = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./-]+$/;

function validateCharacterEntry(id, entry) {
  if (!id || typeof id !== "string" || !entry || typeof entry !== "object") return "Invalid character entry";
  if (typeof entry.src !== "string" || !SAFE_ASSET_PATH.test(entry.src)) return "Sprite src must be a safe relative asset path";
  if (!entry.animations || typeof entry.animations !== "object" || Array.isArray(entry.animations)) return "Character animations must be an object";
  return null;
}

export async function loadCharacterSpriteSheets(manifest, registry, options = {}) {
  if (!manifest || typeof manifest !== "object") throw new TypeError("Asset manifest is required");
  if (!registry || typeof registry.registerSpriteSheet !== "function") throw new TypeError("Asset registry is required");
  const imageFactory = options.imageFactory ?? (() => new Image());
  const baseUrl = options.baseUrl ?? "./";
  const report = { loaded: [], failed: [], skipped: [] };
  const characters = manifest.characters ?? {};

  for (const [id, entry] of Object.entries(characters)) {
    const invalid = validateCharacterEntry(id, entry);
    if (invalid) {
      report.failed.push({ id, reason: invalid });
      continue;
    }
    const animations = Object.fromEntries(Object.entries(entry.animations).filter(([, clip]) => clip && typeof clip === "object"));
    if (!Object.keys(animations).length) {
      report.skipped.push({ id, reason: "No animation clips are configured yet" });
      continue;
    }
    try {
      const image = imageFactory();
      if (!image) throw new Error("Image factory returned no image");
      const url = new URL(entry.src, baseUrl).href;
      image.decoding = "async";
      image.src = url;
      if (typeof image.decode === "function") {
        await image.decode();
      } else {
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error("Image failed to load"));
        });
      }
      if (image.naturalWidth === 0 || image.naturalHeight === 0) throw new Error("Decoded sprite sheet has no dimensions");
      registry.registerSpriteSheet(id, image, animations);
      report.loaded.push({ id, src: entry.src, clips: Object.keys(animations) });
    } catch (error) {
      report.failed.push({ id, src: entry.src, reason: error?.message ?? "Unknown image loading error" });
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
