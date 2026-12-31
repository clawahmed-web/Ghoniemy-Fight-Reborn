import test from "node:test";
import assert from "node:assert/strict";
import { Stage } from "../src/stage.js";

function context() {
  const calls = [];
  const gradient = { addColorStop() {} };
  return {
    calls,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    fillRect: (...args) => calls.push(["fillRect", ...args]),
    save: () => calls.push(["save"]),
    restore: () => calls.push(["restore"]),
    drawImage: (...args) => calls.push(["drawImage", ...args])
  };
}

test("stage layers validate inputs and reject duplicate ids", () => {
  const stage = new Stage();
  const image = { width: 320, height: 180 };
  assert.throws(() => stage.addImageLayer({ id: "sky", image: null }), /Decoded image/);
  assert.throws(() => stage.addImageLayer({ id: "sky", image, scale: 0 }), /scale must be positive/);
  assert.throws(() => stage.addImageLayer({ id: "sky", image, opacity: 1.1 }), /opacity between 0 and 1/);
  stage.addImageLayer({ id: "sky", image });
  assert.throws(() => stage.addImageLayer({ id: "sky", image }), /Duplicate stage layer/);
});

test("stage layers are depth sorted and can be removed", () => {
  const stage = new Stage();
  const image = { width: 100, height: 50 };
  stage.addImageLayer({ id: "front", image, depth: 1 });
  stage.addImageLayer({ id: "back", image, depth: .2 });
  assert.deepEqual(stage.layers.map(layer => layer.id), ["back", "front"]);
  assert.equal(stage.removeImageLayer("back"), true);
  assert.equal(stage.removeImageLayer("missing"), false);
});

test("parallax layers tile across the full viewport", () => {
  const stage = new Stage();
  const image = { width: 100, height: 50 };
  stage.addImageLayer({ id: "far", image, depth: .25, scale: 1 });
  const ctx = context();
  stage.draw(ctx, 960, 540, 200);
  const draws = ctx.calls.filter(call => call[0] === "drawImage");
  assert.ok(draws.length >= 10);
  assert.equal(draws[0][2], -150);
  assert.equal(draws[0][3], 0);
});
