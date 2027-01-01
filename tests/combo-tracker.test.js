import test from "node:test";
import assert from "node:assert/strict";
import { createComboTracker, recordComboHit, updateComboTracker, clearComboTracker } from "../src/systems/combo-tracker.js";

test("starts a combo and accumulates consecutive hit count and damage", () => {
  const tracker = createComboTracker();
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 6, time: 1 });
  const combo = recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 9, time: 1.5 });
  assert.equal(combo.count, 2);
  assert.equal(combo.damage, 15);
});

test("a late hit or a different defender starts a new combo", () => {
  const tracker = createComboTracker({ windowSeconds: 1 });
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 5, time: 1 });
  assert.equal(recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 7, time: 2.01 }).count, 1);
  assert.equal(recordComboHit(tracker, { attackerId: "p1", defenderId: "p3", damage: 4, time: 2.2 }).count, 1);
});

test("combo entries expire after the combo window", () => {
  const tracker = createComboTracker();
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 6, time: 1 });
  assert.deepEqual(updateComboTracker(tracker, 2.2), []);
});

test("combo tracker can be cleared and rejects invalid hit data", () => {
  const tracker = createComboTracker();
  assert.throws(() => recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 0, time: 1 }), /Valid/);
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 6, time: 1 });
  clearComboTracker(tracker);
  assert.equal(tracker.entries.size, 0);
});

test("rejects out-of-order hit timestamps without changing the active combo", () => {
  const tracker = createComboTracker();
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 6, time: 2 });
  assert.throws(
    () => recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 9, time: 1.9 }),
    RangeError
  );
  const [entry] = updateComboTracker(tracker, 2);
  assert.equal(entry.count, 1);
  assert.equal(entry.damage, 6);
});

test("rejects combo maintenance time rollback without expiring or mutating entries", () => {
  const tracker = createComboTracker();
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 8, time: 3 });
  assert.throws(() => updateComboTracker(tracker, 2.5), RangeError);
  const [entry] = updateComboTracker(tracker, 3);
  assert.deepEqual(entry, {
    attackerId: "p1",
    defenderId: "p2",
    count: 1,
    damage: 8,
    lastHitAt: 3
  });
});

test("combo maintenance validates every entry before expiring any entry", () => {
  const tracker = createComboTracker({ windowSeconds: 1 });
  recordComboHit(tracker, { attackerId: "p1", defenderId: "p2", damage: 5, time: 1 });
  recordComboHit(tracker, { attackerId: "p3", defenderId: "p4", damage: 7, time: 3 });

  assert.throws(() => updateComboTracker(tracker, 2.5), RangeError);
  assert.equal(tracker.entries.size, 2, "a rejected maintenance pass must not partially expire earlier entries");

  const remaining = updateComboTracker(tracker, 3);
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].attackerId, "p3");
});
