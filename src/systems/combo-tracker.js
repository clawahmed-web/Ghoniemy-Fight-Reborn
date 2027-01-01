const COMBO_WINDOW = 1.15;

export function createComboTracker({ windowSeconds = COMBO_WINDOW } = {}) {
  if (!Number.isFinite(windowSeconds) || windowSeconds <= 0) throw new RangeError("Combo window must be positive");
  return { windowSeconds, entries: new Map() };
}

export function recordComboHit(tracker, { attackerId, defenderId, damage, time }) {
  if (!tracker || !(tracker.entries instanceof Map) || !attackerId || !defenderId ||
      !Number.isFinite(damage) || damage <= 0 || !Number.isFinite(time) || time < 0) {
    throw new TypeError("Valid combo tracker and hit details are required");
  }
  const previous = tracker.entries.get(attackerId);
  if (previous && time < previous.lastHitAt) {
    throw new RangeError("Combo hit time must not move backwards");
  }
  const continues = previous && previous.defenderId === defenderId && time - previous.lastHitAt <= tracker.windowSeconds;
  const entry = {
    attackerId,
    defenderId,
    count: continues ? previous.count + 1 : 1,
    damage: (continues ? previous.damage : 0) + damage,
    lastHitAt: time
  };
  tracker.entries.set(attackerId, entry);
  return { ...entry };
}

export function updateComboTracker(tracker, time) {
  if (!tracker || !(tracker.entries instanceof Map) || !Number.isFinite(time) || time < 0) {
    throw new TypeError("Valid combo tracker and time are required");
  }
  for (const entry of tracker.entries.values()) {
    if (time < entry.lastHitAt) throw new RangeError("Combo update time must not move backwards");
  }
  for (const [id, entry] of tracker.entries) {
    if (time - entry.lastHitAt > tracker.windowSeconds) tracker.entries.delete(id);
  }
  return [...tracker.entries.values()].map(entry => ({ ...entry }));
}

export function clearComboTracker(tracker) {
  if (!tracker || !(tracker.entries instanceof Map)) throw new TypeError("Valid combo tracker is required");
  tracker.entries.clear();
}
