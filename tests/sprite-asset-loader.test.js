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
const clip = { frameWidth: 32, frameHeight: 48, frameCount: 4, fps: 8, loop: true, columns: 4 };

test("loads manifest-driven character sheets and registers available clips", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: { ember: { src: "assets/sprites/ember.png", animations: { idle: clip } } } }, assets, { baseUrl: "https://game.test/" , imageFactory: () => image() });
  assert.deepEqual(report.loaded.map(item => item.id), ["ember"]);
  assert.deepEqual(assets.sheets.get("ember").animations.idle.definition, clip);
});

test("isolates image decode failures and keeps other characters loadable", async () => {
  const assets = registry();
  let count = 0;
  const report = await loadCharacterSpriteSheets({ characters: {
    ember: { src: "assets/ember.png", animations: { idle: clip } },
    volt: { src: "assets/volt.png", animations: { idle: clip } }
  } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image({ fail: ++count === 1 }) });
  assert.deepEqual(report.failed.map(item => item.id), ["ember"]);
  assert.deepEqual(report.loaded.map(item => item.id), ["volt"]);
});

test("skips empty clips and rejects unsafe paths without requesting them", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: {
    ember: { src: "assets/ember.png", animations: {} },
    volt: { src: "/volt.png", animations: { idle: clip } }
  } }, assets, { imageFactory: () => image() });
  assert.equal(report.skipped.length + report.failed.length, 2);
  assert.equal(assets.sheets.size, 0);
});

test("loads a JSON manifest through an injectable fetch implementation", async () => {
  const assets = registry();
  const report = await loadSpriteManifest("./src/systems/asset-manifest.json", assets, {
    fetchImpl: async () => ({ ok: true, async json() { return { characters: {} }; } }),
    baseUrl: "https://game.test/"
  });
  assert.deepEqual(report, { loaded: [], failed: [], skipped: [] });
});

test("keeps valid clips and reports invalid or out-of-bounds clips separately", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: {
    ember: { src: "assets/ember.png", animations: {
      idle: clip,
      punch: { ...clip, frameWidth: 999 },
      broken: { ...clip, fps: 0 }
    } }
  } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.deepEqual(report.loaded[0].clips, ["idle"]);
  assert.equal(report.failed.length, 2);
  assert.deepEqual(Object.keys(assets.sheets.get("ember").animations), ["idle"]);
});

test("skips a sheet when every clip exceeds its decoded image bounds", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: {
    ember: { src: "assets/ember.png", animations: { idle: { ...clip, frameWidth: 256 } } }
  } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.equal(report.skipped[0].id, "ember");
  assert.equal(assets.sheets.size, 0);
});

test("loads different animation clips from separate original source sheets", async () => {
  const assets = registry();
  const report = await loadCharacterSpriteSheets({ characters: {
    ghoniemy: { animations: {
      idle: { ...clip, src: "assets/idle.png" },
      walk: { ...clip, src: "assets/walk.png" }
    } }
  } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.equal(report.loaded.length, 2);
  assert.deepEqual(Object.keys(assets.sheets.get("ghoniemy").animations), ["idle", "walk"]);
  assert.notEqual(assets.sheets.get("ghoniemy").animations.idle.image, assets.sheets.get("ghoniemy").animations.walk.image);
});

test("loads an ordered list of individual PNG frames for one animation", async () => {
  const assets = registry();
  const paths = ["f01.png", "f02.png", "f03.png", "f04.png", "f05.png", "f06.png"];
  const report = await loadCharacterSpriteSheets({ characters: { ghoniemy: { animations: {
    idle: { frames: paths, frameWidth: 512, frameHeight: 768, frameCount: 6, fps: 6, loop: true, columns: 1 }
  } } } }, assets, { baseUrl: "https://game.test/", imageFactory: () => image() });
  assert.equal(report.loaded[0].frames, 6);
  assert.equal(assets.sheets.get("ghoniemy").animations.idle.image.length, 6);
});
