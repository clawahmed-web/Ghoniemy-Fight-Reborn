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

test("camera dead zone holds position while the fighter midpoint stays inside it", () => {
  assert.equal(getCameraTarget([{ x: 650 }, { x: 750 }], {
    currentCameraX: 200,
    deadZoneRatio: 0.2
  }), 200);
});

test("camera dead zone follows only after the midpoint crosses an inner edge", () => {
  assert.equal(getCameraTarget([{ x: 950 }, { x: 1050 }], {
    currentCameraX: 200,
    deadZoneRatio: 0.2
  }), 232);
  assert.equal(getCameraTarget([{ x: 250 }, { x: 350 }], {
    currentCameraX: 200,
    deadZoneRatio: 0.2
  }), 108);
});

test("camera dead zone rejects invalid ratios and positions", () => {
  assert.throws(() => getCameraTarget([{ x: 10 }, { x: 20 }], { deadZoneRatio: 0.5 }), /valid camera/);
  assert.throws(() => getCameraTarget([{ x: 10 }, { x: 20 }], { currentCameraX: -1 }), /valid camera/);
});

test("camera dead-zone treats exact inner-edge positions as inside the hold region", () => {
  const options = { currentCameraX: 200, viewportWidth: 960, worldWidth: 1600, deadZoneRatio: 0.2 };
  assert.equal(getCameraTarget([{ x: 292 }, { x: 492 }], options), 200);
  assert.equal(getCameraTarget([{ x: 868 }, { x: 1068 }], options), 200);
});

test("camera dead-zone clamps a crossed edge at the world boundary", () => {
  const options = { currentCameraX: 0, viewportWidth: 960, worldWidth: 1600, deadZoneRatio: 0.2 };
  assert.equal(getCameraTarget([{ x: -100 }, { x: 0 }], options), 0);
  assert.equal(getCameraTarget([{ x: 1590 }, { x: 1600 }], { ...options, currentCameraX: 640 }), 640);
});
