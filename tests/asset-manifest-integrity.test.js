import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "src/systems/asset-manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

test("sprite manifest declares ordered PNG frame sequences", () => {
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(manifest.spriteFormat.image, "PNG");
  assert.equal(manifest.spriteFormat.layout, "ordered frame sequence");
});

test("registered animation sequences contain safe, present transparent PNG frames", () => {
  const animations = Object.entries(manifest.characters ?? {}).flatMap(([characterId, character]) =>
    Object.entries(character.animations ?? {}).map(([clipId, clip]) => ({ characterId, clipId, clip })));
  assert.ok(animations.length > 0, "at least one approved animation must be registered");

  for (const { characterId, clipId, clip } of animations) {
    assert.ok(Array.isArray(clip.frames), `${characterId}/${clipId} needs ordered frame paths`);
    assert.equal(clip.frames.length, clip.frameCount);
    assert.ok(clip.frames.length >= 2);
    assert.ok(clip.frames.every(path => typeof path === "string" && !isAbsolute(path) &&
      !path.split(/[\\/]/).includes("..")), `${characterId}/${clipId} paths must be safe and relative`);
    for (const path of clip.frames) {
      const imagePath = resolve(root, path);
      assert.ok(imagePath.startsWith(root + sep));
      const image = readFileSync(imagePath);
      assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
      assert.ok([4, 6].includes(image[25]), `${path} must include alpha`);
    }
    for (const field of ["frameWidth", "frameHeight", "frameCount", "columns", "fps"]) {
      assert.ok(Number.isFinite(clip[field]) && clip[field] > 0, `${clipId} needs positive ${field}`);
    }
    assert.equal(typeof clip.loop, "boolean");
  }
});


test("approved Ghoniemy pack ships six separate idle PNG frames and no idle GIF", () => {
  const idle = manifest.characters?.ghoniemy?.animations?.idle;
  assert.ok(idle, "Ghoniemy idle animation must be registered");
  assert.equal(idle.frameCount, 6);
  assert.equal(idle.frames.length, 6);
  assert.ok(idle.frames.every(path => path.endsWith(".png")));
  const idleCardDirectory = resolve(root, "assets/characters/ghoniemy/approved/Ghoniemy/Idle_Card_008");
  assert.equal(existsSync(resolve(idleCardDirectory, "ghoniemy_idle_breathing_preview.gif")), false);
});
