import test from "node:test";
import assert from "node:assert/strict";
import { GameLoop } from "../src/core/game-loop.js";

function harness() {
  const queue = new Map();
  let id = 0;
  return {
    requestFrame(callback) { const next = ++id; queue.set(next, callback); return next; },
    cancelFrame(next) { queue.delete(next); },
    run(timestamp) { const [key, callback] = queue.entries().next().value; queue.delete(key); callback(timestamp); },
    get pending() { return queue.size; }
  };
}

test("uses fixed updates and clamps long frame gaps", () => {
  const frames = harness();
  const updates = [];
  const renders = [];
  const loop = new GameLoop({
    update: dt => updates.push(dt),
    render: alpha => renders.push(alpha),
    requestFrame: cb => frames.requestFrame(cb),
    cancelFrame: id => frames.cancelFrame(id)
  });
  loop.start();
  frames.run(0);
  frames.run(100);
  assert.equal(updates.length, 6);
  assert.ok(updates.every(dt => Math.abs(dt - 1 / 60) < 1e-12));
  frames.run(5000);
  assert.equal(updates.length, 21);
  assert.equal(renders.length, 3);
  loop.stop();
  assert.equal(frames.pending, 0);
});

test("start is idempotent and stop cancels the scheduled frame", () => {
  const frames = harness();
  const loop = new GameLoop({
    update() {}, render() {},
    requestFrame: cb => frames.requestFrame(cb),
    cancelFrame: id => frames.cancelFrame(id)
  });
  loop.start();
  loop.start();
  assert.equal(frames.pending, 1);
  loop.stop();
  assert.equal(frames.pending, 0);
});


test("default browser frame callbacks retain the global receiver", () => {
  const originalRequest = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  let scheduled = null;
  let cancelled = null;
  globalThis.requestAnimationFrame = function(callback) {
    assert.equal(this, globalThis);
    scheduled = callback;
    return 73;
  };
  globalThis.cancelAnimationFrame = function(id) {
    assert.equal(this, globalThis);
    cancelled = id;
  };
  try {
    const loop = new GameLoop({ update() {}, render() {} });
    loop.start();
    assert.equal(typeof scheduled, "function");
    loop.stop();
    assert.equal(cancelled, 73);
  } finally {
    if (originalRequest === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = originalRequest;
    if (originalCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = originalCancel;
  }
});
