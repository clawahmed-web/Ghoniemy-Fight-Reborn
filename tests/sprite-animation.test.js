import test from "node:test";
import assert from "node:assert/strict";
import { getSpriteFrameIndex, getSpriteFrameRect, drawSpriteAnimation } from "../src/systems/sprite-animation.js";

const clip = { frameWidth: 64, frameHeight: 96, frameCount: 6, fps: 10, loop: true, columns: 3 };

test("advances frames at the configured frame rate", () => {
  assert.equal(getSpriteFrameIndex(clip, 0), 0);
  assert.equal(getSpriteFrameIndex(clip, 0.21), 2);
  assert.equal(getSpriteFrameIndex(clip, 0.59), 5);
});

test("loops or holds the final frame according to playback mode", () => {
  assert.equal(getSpriteFrameIndex(clip, 0.6), 0);
  assert.equal(getSpriteFrameIndex({ ...clip, loop: false }, 4), 5);
});

test("maps frame indices to a row and column in the atlas", () => {
  assert.deepEqual(getSpriteFrameRect(clip, 0.4), { index: 4, sx: 64, sy: 96, sw: 64, sh: 96 });
});

test("rejects invalid definitions and elapsed times", () => {
  assert.throws(() => getSpriteFrameIndex({ ...clip, frameCount: 0 }), /frameCount/);
  assert.throws(() => getSpriteFrameIndex(clip, -1), /non-negative/);
});

test("draws only the selected source frame", () => {
  let args;
  const ctx = { drawImage(...values) { args = values; } };
  const image = {};
  const frame = drawSpriteAnimation(ctx, image, clip, 0.4, 10, 20, 128, 192);
  assert.deepEqual(args, [image, 64, 96, 64, 96, 10, 20, 128, 192]);
  assert.equal(frame.index, 4);
});

test("draws a separate PNG frame while preserving its aspect ratio and ground anchor", () => {
  let args;
  const ctx = { drawImage(...values) { args = values; } };
  const frames = Array.from({ length: 6 }, () => ({ naturalWidth: 256, naturalHeight: 512 }));
  const frame = drawSpriteAnimation(ctx, frames, { ...clip, columns: 1 }, 0.2, 10, 20, 100, 200);
  assert.deepEqual(args, [frames[2], 60, 20, 50, 100]);
  assert.equal(frame.index, 2);
});
