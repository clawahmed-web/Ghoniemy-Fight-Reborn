const finite = value => Number.isFinite(value);

export function getCameraTarget(fighters, { viewportWidth = 960, worldWidth = 1600 } = {}) {
  if (!Array.isArray(fighters) || fighters.length < 2 ||
      !fighters.every(fighter => fighter && finite(fighter.x)) ||
      !finite(viewportWidth) || viewportWidth <= 0 ||
      !finite(worldWidth) || worldWidth <= 0) {
    throw new RangeError("Two fighters and positive finite world dimensions are required");
  }
  const midpoint = (fighters[0].x + fighters[1].x) / 2;
  return Math.max(0, Math.min(midpoint - viewportWidth / 2, Math.max(0, worldWidth - viewportWidth)));
}
