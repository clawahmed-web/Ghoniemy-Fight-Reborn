const finite = value => Number.isFinite(value);

export function getCameraTarget(fighters, {
  viewportWidth = 960,
  worldWidth = 1600,
  currentCameraX = 0,
  deadZoneRatio = 0
} = {}) {
  if (!Array.isArray(fighters) || fighters.length < 2 ||
      !fighters.every(fighter => fighter && finite(fighter.x)) ||
      ![viewportWidth, worldWidth, currentCameraX, deadZoneRatio].every(finite) ||
      viewportWidth <= 0 || worldWidth <= 0 ||
      currentCameraX < 0 || deadZoneRatio < 0 || deadZoneRatio >= 0.5) {
    throw new RangeError("Two fighters and valid camera dimensions, position and dead-zone ratio are required");
  }

  const maxCameraX = Math.max(0, worldWidth - viewportWidth);
  const midpoint = (fighters[0].x + fighters[1].x) / 2;
  if (deadZoneRatio === 0) {
    return Math.max(0, Math.min(midpoint - viewportWidth / 2, maxCameraX));
  }
  const deadZone = viewportWidth * deadZoneRatio;
  const leftEdge = currentCameraX + deadZone;
  const rightEdge = currentCameraX + viewportWidth - deadZone;
  let target = currentCameraX;

  if (midpoint < leftEdge) target = midpoint - deadZone;
  else if (midpoint > rightEdge) target = midpoint - viewportWidth + deadZone;

  return Math.max(0, Math.min(target, maxCameraX));
}
