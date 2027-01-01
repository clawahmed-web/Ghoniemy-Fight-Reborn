import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { dirname, isAbsolute, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "src/systems/asset-manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function decodeAlphaSummary(png, label) {
  assert.ok(png.subarray(0, 8).equals(PNG_SIGNATURE), `${label} must have a PNG signature`);
  let offset = 8;
  let header;
  const imageData = [];
  let sawEnd = false;

  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    assert.ok(dataEnd + 4 <= png.length, `${label} has a truncated ${type} chunk`);
    const data = png.subarray(dataStart, dataEnd);

    if (type === "IHDR") {
      assert.equal(header, undefined, `${label} has duplicate IHDR chunks`);
      assert.equal(length, 13);
      header = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        bitDepth: data[8],
        colorType: data[9],
        compression: data[10],
        filter: data[11],
        interlace: data[12]
      };
    } else if (type === "IDAT") {
      imageData.push(data);
    } else if (type === "IEND") {
      assert.equal(length, 0);
      sawEnd = true;
      offset = dataEnd + 4;
      break;
    }
    offset = dataEnd + 4;
  }

  assert.ok(header, `${label} is missing IHDR`);
  assert.ok(sawEnd, `${label} is missing IEND`);
  assert.equal(offset, png.length, `${label} has trailing data after IEND`);
  assert.ok(imageData.length > 0, `${label} is missing IDAT data`);
  assert.ok(header.width > 0 && header.height > 0, `${label} has invalid dimensions`);
  assert.equal(header.compression, 0, `${label} uses unsupported PNG compression`);
  assert.equal(header.filter, 0, `${label} uses an unsupported PNG filter method`);
  assert.equal(header.interlace, 0, `${label} must be non-interlaced for pixel validation`);
  assert.ok([4, 6].includes(header.colorType), `${label} must encode an alpha channel`);
  assert.ok([8, 16].includes(header.bitDepth), `${label} uses an unsupported alpha bit depth`);

  const channels = header.colorType === 6 ? 4 : 2;
  const bytesPerSample = header.bitDepth / 8;
  const bytesPerPixel = channels * bytesPerSample;
  const rowBytes = header.width * bytesPerPixel;
  const inflated = inflateSync(Buffer.concat(imageData));
  assert.equal(inflated.length, header.height * (rowBytes + 1),
    `${label} decompressed pixel data length does not match IHDR dimensions`);

  const previous = Buffer.alloc(rowBytes);
  let hasTransparentPixel = false;
  let hasVisiblePixel = false;
  let cursor = 0;

  for (let y = 0; y < header.height; y += 1) {
    const filterType = inflated[cursor++];
    const row = Buffer.from(inflated.subarray(cursor, cursor + rowBytes));
    cursor += rowBytes;
    assert.ok(filterType <= 4, `${label} uses an invalid PNG row filter`);

    for (let i = 0; i < rowBytes; i += 1) {
      const left = i >= bytesPerPixel ? row[i - bytesPerPixel] : 0;
      const up = previous[i];
      const upperLeft = i >= bytesPerPixel ? previous[i - bytesPerPixel] : 0;
      let predictor = 0;
      if (filterType === 1) predictor = left;
      else if (filterType === 2) predictor = up;
      else if (filterType === 3) predictor = Math.floor((left + up) / 2);
      else if (filterType === 4) {
        const p = left + up - upperLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upperLeft);
        predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upperLeft;
      }
      row[i] = (row[i] + predictor) & 0xff;
    }

    for (let x = 0; x < header.width; x += 1) {
      const alphaOffset = x * bytesPerPixel + (channels - 1) * bytesPerSample;
      const alpha = bytesPerSample === 1
        ? row[alphaOffset]
        : row.readUInt16BE(alphaOffset);
      if (alpha === 0) hasTransparentPixel = true;
      if (alpha > 0) hasVisiblePixel = true;
    }
    row.copy(previous);
  }

  return { ...header, hasTransparentPixel, hasVisiblePixel };
}

test("sprite manifest declares ordered PNG frame sequences", () => {
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(manifest.spriteFormat.image, "PNG");
  assert.equal(manifest.spriteFormat.layout, "ordered frame sequence");
});

test("registered animation sequences contain safe PNG frames with real transparent pixels", () => {
  const animations = Object.entries(manifest.characters ?? {}).flatMap(([characterId, character]) =>
    Object.entries(character.animations ?? {}).map(([clipId, clip]) => ({ characterId, clipId, clip })));
  assert.ok(animations.length > 0, "at least one approved animation must be registered");

  for (const { characterId, clipId, clip } of animations) {
    assert.ok(Array.isArray(clip.frames), `${characterId}/${clipId} needs ordered frame paths`);
    assert.equal(clip.frames.length, clip.frameCount);
    assert.ok(clip.frames.length >= 2);
    assert.ok(clip.frames.every(path => typeof path === "string" && !isAbsolute(path) &&
      !path.split(/[\\/]/).includes("..")), `${characterId}/${clipId} paths must be safe and relative`);
    let decodedFrameSize;\n    for (const path of clip.frames) {
      const imagePath = resolve(root, path);
      assert.ok(imagePath.startsWith(root + sep));
      const image = readFileSync(imagePath);
      const decoded = decodeAlphaSummary(image, path);
      assert.equal(decoded.width, clip.frameWidth, `${path} width does not match manifest`);
      assert.equal(decoded.height, clip.frameHeight, `${path} height does not match manifest`);
      assert.ok(decoded.hasTransparentPixel, `${path} has no fully transparent pixels`);
      assert.ok(decoded.hasVisiblePixel, `${path} has no visible pixels`);
    }
    for (const field of ["frameWidth", "frameHeight", "frameCount", "columns", "fps"]) {
      assert.ok(Number.isFinite(clip[field]) && clip[field] > 0, `${clipId} needs positive ${field}`);
    }
    assert.equal(typeof clip.loop, "boolean");
  }
});
