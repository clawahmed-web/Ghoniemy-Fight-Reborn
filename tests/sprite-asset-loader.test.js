import test from "node:test";
import assert from "node:assert/strict";
import { loadCharacterSpriteSheets, loadSpriteManifest } from "../src/systems/sprite-asset-loader.js";

function registry() {
  const sheets = new Map();
  return { sheets, registerSpriteSheet(key, image, animations) {
    const current = sheets.get(key) ?? { animations: {} };
    for (const [name, definition] of Object.entries(animations)) current.animations[name] = { image, definition };
    sheets.set(key, current);
  } };
}
function image({ fail = false } = {}) {
  return { naturalWidth: 128, naturalHeight: 96, async decode() { if (fail) throw new Error("decode failed"); } };
}
const clip = { frameWidth: 32, frameHeight: 48, frameCount: 4, fps: 8, loop: true, columns: 1 };
const sequence = { ...clip, frames: ["f01.png", "f02.png", "f03.png", "f04.png"] };

test("loads an ordered list of individual PNG frames for one animation", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: { ghoniemy: { animations: { idle: sequence } } } },
    assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.equal(report.loaded.length, 1);
  assert.equal(report.loaded[0].frames, 4);
  assert.equal(assets.sheets.get("ghoniemy").animations.idle.image.length, 4);
});
test("preserves frame order and registers separate clips", async () => {
  const assets = registry();
  const requested = [];
  const report = await loadCharacterSpriteSheets({ characters: { ghoniemy: { animations: {
    idle: sequence, walk: { ...sequence, frames: ["w1.png", "w2.png", "w3.png", "w4.png"] }
  } } } }, assets, { baseUrl: "https://game.test/", imageFactory: () => {
    const item = image(); Object.defineProperty(item, "src", { set(value) { requested.push(value); } }); return item;
  } });
  assert.equal(report.loaded.length, 2);
  assert.deepEqual(requested, ["https://game.test/f01.png","https://game.test/f02.png","https://game.test/f03.png","https://game.test/f04.png",
    "https://game.test/w1.png","https://game.test/w2.png","https://game.test/w3.png","https://game.test/w4.png"]);
  assert.equal(assets.sheets.get("ghoniemy").animations.walk.image.length, 4);
});
test("isolates frame decode failures and keeps other clips loadable", async () => {
  const assets = registry(); let count = 0;
  const report = await loadCharacterSpriteSheets({ characters: { ghoniemy: { animations: {
    idle: sequence, walk: { ...sequence, frames: ["w1.png","w2.png","w3.png","w4.png"] }
  } } } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image({ fail: ++count === 1 }) });
  assert.equal(report.failed.length, 1);
  assert.equal(report.loaded.length, 1);
  assert.ok(assets.sheets.get("ghoniemy").animations.walk);
});
test("rejects unsafe paths and skips characters with no clips", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: {
    ghoniemy: { animations: { unsafe: { ...sequence, frames: ["../escape.png","2.png","3.png","4.png"] } } },
    empty: { animations: {} }
  } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.equal(report.failed.length, 1);
  assert.equal(report.skipped.length, 1);
  assert.equal(assets.sheets.size, 0);
});
test("loads a JSON manifest through an injectable fetch implementation", async () => {
  const report = await loadSpriteManifest("./src/systems/asset-manifest.json", registry(), {
    fetchImpl: async () => ({ ok: true, async json() { return { characters: {} }; } }),
    baseUrl: "https://game.test/"
  });
  assert.deepEqual(report, { loaded: [], failed: [], skipped: [] });
});

test("resolves manifest frame paths from the application root", async () => {
  const requested = [];
  const report = await loadSpriteManifest("./src/systems/asset-manifest.json", registry(), {
    fetchImpl: async () => ({ ok: true, async json() { return { characters: {
      ghoniemy: { animations: { idle: { ...clip, frames: ["assets/idle-1.png", "assets/idle-2.png", "assets/idle-3.png", "assets/idle-4.png"] } } }
    } }; } }),
    imageFactory: () => {
      const item = image();
      Object.defineProperty(item, "src", { set(value) { requested.push(value); } });
      return item;
    }
  });
  assert.equal(report.loaded.length, 1);
  assert.deepEqual(requested, [
    "http://localhost/assets/idle-1.png",
    "http://localhost/assets/idle-2.png",
    "http://localhost/assets/idle-3.png",
    "http://localhost/assets/idle-4.png"
  ]);
});
