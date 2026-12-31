import test from "node:test";
import assert from "node:assert/strict";
import { Viewport } from "../src/systems/viewport.js";

test("fits a 16:9 logical scene inside a wide viewport", () => {
  const view = new Viewport();
  assert.equal(view.resize(1200, 600, 1), true);
  assert.equal(view.scale, 600 / 540);
  assert.equal(view.offsetX, 66.66666666666663);
  assert.equal(view.offsetY, 0);
});

test("caps device pixel ratio and keeps a centered logical scene", () => {
  const view = new Viewport({ logicalWidth: 960, logicalHeight: 540, maxDpr: 2 });
  view.resize(480, 320, 3);
  assert.equal(view.pixelWidth, 960);
  assert.equal(view.pixelHeight, 640);
  assert.equal(view.scale, 1);
  assert.equal(view.offsetY, 50);
});

test("converts pointer coordinates and rejects letterbox bars", () => {
  const view = new Viewport();
  view.resize(1200, 600, 1);
  const rect = { left: 10, top: 20, width: 1200, height: 600 };
  assert.deepEqual(view.toLogical(610, 320, rect), { x: 480, y: 270 });
  assert.equal(view.toLogical(20, 320, rect), null);
});

test("ignores zero-sized resize requests without corrupting the previous layout", () => {
  const view = new Viewport();
  view.resize(960, 540, 1);
  assert.equal(view.resize(0, 540, 1), false);
  assert.equal(view.scale, 1);
});
