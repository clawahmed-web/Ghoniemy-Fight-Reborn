import test from "node:test";
import assert from "node:assert/strict";
import { drawFighterMarkers } from "../src/systems/fighter-renderer.js";

function mockContext() {
  const calls = [];
  return {
    calls,
    save() { calls.push("save"); },
    restore() { calls.push("restore"); },
    beginPath() { calls.push("beginPath"); },
    ellipse() { calls.push("ellipse"); },
    arc() { calls.push("arc"); },
    fill() { calls.push("fill"); },
    stroke() { calls.push("stroke"); },
    moveTo() { calls.push("moveTo"); },
    lineTo() { calls.push("lineTo"); },
    fillText(text) { calls.push(text); }
  };
}

test("draws a labeled non-art marker for each fighter", () => {
  const ctx = mockContext();
  drawFighterMarkers(ctx, [{ id: "player-1", x: 200, action: "idle" }, { id: "player-2", x: 700, action: "idle" }]);
  assert.ok(ctx.calls.includes("PLAYER 1 · ART SLOT"));
  assert.ok(ctx.calls.includes("PLAYER 2 · ART SLOT"));
  assert.equal(ctx.calls.filter(call => call === "save").length, 2);
  assert.equal(ctx.calls.filter(call => call === "restore").length, 2);
});

test("shows the current action and supports a defeated fighter", () => {
  const ctx = mockContext();
  drawFighterMarkers(ctx, [{ id: "player-1", x: 200, action: "Punch", defeated: true, blocking: false }]);
  assert.ok(ctx.calls.includes("PUNCH"));
});

test("rejects invalid drawing input", () => {
  assert.throws(() => drawFighterMarkers(null, []), /Canvas context/);
  assert.throws(() => drawFighterMarkers(mockContext(), null), /fighter list/);
});
