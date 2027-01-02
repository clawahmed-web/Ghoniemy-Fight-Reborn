import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "src/systems/asset-manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

test("sprite manifest uses the supported schema and format", () => {
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(manifest.spriteFormat.image, "PNG");
  assert.equal(manifest.spriteFormat.layout, "row-major grid");
});

test("an empty production manifest explicitly keeps the procedural fallback available", () => {
  const characters = manifest.characters ?? {};
  const animations = Object.values(characters)
    .flatMap(character => Object.values(character.animations ?? {}));

  if (animations.length === 0) {
    assert.deepEqual(characters, {},
      "when no approved sprite sheets exist, do not leave stale character entries");
    return;
  }

  for (const [characterId, character] of Object.entries(characters)) {
    assert.ok(character.animations && typeof character.animations === "object",
      `${characterId} must expose an animations map`);
  }
});

test("every registered animation points to a safe, present RGBA PNG with enough frames", () => {
  const animations = Object.entries(manifest.characters ?? {})
    .flatMap(([characterId, character]) =>
      Object.entries(character.animations ?? {}).map(([clipId, clip]) => ({
        characterId, clipId, clip
      }))
    );

  for (const { characterId, clipId, clip } of animations) {
    assert.equal(typeof clip.src, "string", `${characterId}/${clipId} needs a source path`);
    assert.ok(!isAbsolute(clip.src), `${characterId}/${clipId} must use a relative path`);
    assert.ok(!clip.src.split(/[\\\\/]/).includes("..") || resolve(dirname(manifestPath), clip.src).startsWith(root + sep),
      `${characterId}/${clipId} must stay inside the repository`);

    const imagePath = resolve(dirname(manifestPath), clip.src);
    assert.ok(imagePath.startsWith(root + sep), `${characterId}/${clipId} escapes the repository`);
    const image = readFileSync(imagePath);
    assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10],
      `${characterId}/${clipId} must be a PNG`);

    for (const field of ["frameWidth", "frameHeight", "frameCount", "columns", "fps"]) {
      assert.ok(Number.isFinite(clip[field]) && clip[field] > 0,
        `${characterId}/${clipId} needs a positive ${field}`);
    }
    for (const field of ["frameWidth", "frameHeight", "frameCount", "columns"]) {
      assert.ok(Number.isInteger(clip[field]),
        `${characterId}/${clipId} ${field} must be an integer`);
    }
    assert.equal(typeof clip.loop, "boolean",
      `${characterId}/${clipId} loop must be explicitly true or false`);

    const imageWidth = image.readUInt32BE(16);
    const imageHeight = image.readUInt32BE(20);
    const pngColorType = image[25];
    assert.ok([4, 6].includes(pngColorType),
      `${characterId}/${clipId} must use a PNG color type with an alpha channel`);

    const requiredRows = Math.ceil(clip.frameCount / clip.columns);
    assert.ok(imageWidth >= clip.frameWidth * clip.columns,
      `${characterId}/${clipId} frame columns exceed the PNG width`);
    assert.ok(imageHeight >= clip.frameHeight * requiredRows,
      `${characterId}/${clipId} frame rows exceed the PNG height`);
  }
});

test("manifest declares every asset group and the complete animation clip contract", () => {
  for (const group of ["locations", "characters", "effects", "audio"]) {
    assert.ok(manifest[group] && typeof manifest[group] === "object" && !Array.isArray(manifest[group]),
      `manifest.${group} must be an object`);
  }

  const fields = manifest.spriteFormat.animationFields;
  assert.deepEqual(fields, ["src", "frameWidth", "frameHeight", "frameCount", "fps", "loop", "columns"]);
  assert.equal(new Set(fields).size, fields.length, "animation field names must be unique");
});


test("production sprite paths stay in the asset tree and never reference test fixtures", () => {
  const forbiddenSegments = new Set(["test", "tests", "fixture", "fixtures", "__tests__", "mock", "mocks"]);
  const animations = Object.entries(manifest.characters ?? {})
    .flatMap(([characterId, character]) =>
      Object.entries(character.animations ?? {}).map(([clipId, clip]) => ({
        characterId, clipId, clip
      }))
    );

  for (const { characterId, clipId, clip } of animations) {
    assert.match(clip.src, /^[a-zA-Z0-9_./-]+$/,
      `${characterId}/${clipId} must use a safe relative path`);
    assert.ok(clip.src.startsWith("assets/"),
      `${characterId}/${clipId} production art must live under assets/`);
    assert.match(clip.src, /\.png$/i,
      `${characterId}/${clipId} must reference a PNG sprite sheet`);
    const segments = clip.src.split("/");
    assert.ok(!segments.some(segment => forbiddenSegments.has(segment.toLowerCase())),
      `${characterId}/${clipId} must not reference test, fixture or mock folders`);
  }
});
