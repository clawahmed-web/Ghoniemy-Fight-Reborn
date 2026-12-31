import test from "node:test";
import assert from "node:assert/strict";
import { addImpact, createImpactFeedback, drawImpactFeedback, updateImpactFeedback } from "../src/systems/impact-feedback.js";

function context() {
  let arcs = 0;
  return {
    get arcs() { return arcs; },
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    arc() { arcs++; }
  };
}

test("impact feedback creates a visible burst for a landed hit", () => {
  const feedback = createImpactFeedback();
  addImpact(feedback, { x: 120, y: 280 });
  const ctx = context();
  drawImpactFeedback(ctx, feedback);
  assert.equal(ctx.arcs, 1);
});

test("blocked impacts use the same lifecycle and expire after their lifetime", () => {
  const feedback = createImpactFeedback();
  addImpact(feedback, { x: 200, y: 300, blocked: true });
  updateImpactFeedback(feedback, 0.1);
  assert.equal(feedback.effects.length, 1);
  updateImpactFeedback(feedback, 0.12);
  assert.equal(feedback.effects.length, 0);
});

test("rejects invalid coordinates and negative delta time", () => {
  const feedback = createImpactFeedback();
  assert.throws(() => addImpact(feedback, { x: NaN, y: 20 }), TypeError);
  assert.throws(() => updateImpactFeedback(feedback, -0.1), RangeError);
});
