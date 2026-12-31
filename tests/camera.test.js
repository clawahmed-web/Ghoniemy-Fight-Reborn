import test from "node:test";
import assert from "node:assert/strict";
import { Camera2D } from "../src/systems/camera.js";

test("camera follows targets with smoothing and clamps to world bounds", () => {
  const camera = new Camera2D({ width: 100, height: 80 });
  camera.setBounds({ left: 0, top: 0, right: 500, bottom: 400 });
  camera.follow(200, 160, 0.5);
  assert.equal(camera.x, 100);
  assert.equal(camera.y, 80);
  camera.follow(900, 900, 1);
  assert.equal(camera.x, 400);
  assert.equal(camera.y, 320);
});

test("camera handles worlds smaller than its viewport without inverted clamp ranges", () => {
  const camera = new Camera2D({ width: 960, height: 540 });
  camera.setBounds({ left: 12, top: 20, right: 300, bottom: 200 });
  camera.follow(200, 100, 1);
  assert.equal(camera.x, 12);
  assert.equal(camera.y, 20);
});

test("camera validates dimensions, targets, smoothing and bounds", () => {
  assert.throws(() => new Camera2D({ width: 0 }), /positive numbers/);
  const camera = new Camera2D();
  assert.throws(() => camera.follow(NaN, 10), /target must be finite/);
  assert.throws(() => camera.follow(10, 10, 1.5), /smoothing must be between/);
  assert.throws(() => camera.setBounds({ left: 2, top: 0, right: 1, bottom: 10 }), /finite and ordered/);
});

test("camera can clear bounds and applies rounded world translation", () => {
  const camera = new Camera2D();
  camera.x = 12.6;
  camera.y = 8.2;
  const calls = [];
  camera.apply({ scale: (...args) => calls.push(["scale", ...args]), translate: (...args) => calls.push(["translate", ...args]) });
  assert.deepEqual(calls, [["scale", 1, 1], ["translate", -13, -8]]);
  camera.setBounds({ left: 0, top: 0, right: 100, bottom: 100 });
  camera.setBounds(null);
  camera.follow(200, 200, 1);
  assert.equal(camera.x, 200);
  assert.equal(camera.y, 200);
});
