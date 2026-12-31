import test from "node:test";
import assert from "node:assert/strict";
import { getCameraTarget } from "../src/systems/camera-follow.js";

test("camera target centers the space between both fighters", () => {
  assert.equal(getCameraTarget([{ x: 700 }, { x: 900 }]), 320);
});

test("camera target clamps to both world edges", () => {
  assert.equal(getCameraTarget([{ x: 100 }, { x: 200 }]), 0);
  assert.equal(getCameraTarget([{ x: 1500 }, { x: 1580 }]), 640);
});

test("camera target rejects missing fighters and invalid dimensions", () => {
  assert.throws(() => getCameraTarget([{ x: 10 }]), /Two fighters/);
  assert.throws(() => getCameraTarget([{ x: 10 }, { x: NaN }]), /Two fighters/);
  assert.throws(() => getCameraTarget([{ x: 10 }, { x: 20 }], { viewportWidth: 0 }), /Two fighters/);
});

test("camera target stays at the origin when the world is narrower than the viewport", () => {
  assert.equal(getCameraTarget([{ x: 40 }, { x: 60 }], { viewportWidth: 960, worldWidth: 500 }), 0);
});
