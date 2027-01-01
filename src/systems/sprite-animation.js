export function validateSpriteAnimation(definition) {
  if (!definition || typeof definition !== "object") throw new TypeError("Sprite animation definition is required");
  const { frameWidth, frameHeight, frameCount, fps, loop = true, columns = frameCount } = definition;
  for (const [name, value] of Object.entries({ frameWidth, frameHeight, frameCount, fps, columns })) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive number`);
  }
  if (!Number.isInteger(frameWidth) || !Number.isInteger(frameHeight) || !Number.isInteger(frameCount) || !Number.isInteger(columns)) throw new TypeError("Sprite dimensions, frame count and columns must be integers");
  if (typeof loop !== "boolean") throw new TypeError("loop must be a boolean");
  return { frameWidth, frameHeight, frameCount, fps, loop, columns };
}
export function getSpriteFrameIndex(definition, elapsedSeconds = 0) {
  const animation = validateSpriteAnimation(definition);
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) throw new RangeError("elapsedSeconds must be a non-negative number");
  const raw = Math.floor(elapsedSeconds * animation.fps);
  return animation.loop ? raw % animation.frameCount : Math.min(raw, animation.frameCount - 1);
}
export function getSpriteFrameRect(definition, elapsedSeconds = 0) {
  const animation = validateSpriteAnimation(definition), index = getSpriteFrameIndex(animation, elapsedSeconds);
  return { index, sx: (index % animation.columns) * animation.frameWidth, sy: Math.floor(index / animation.columns) * animation.frameHeight, sw: animation.frameWidth, sh: animation.frameHeight };
}
export function drawSpriteAnimation(ctx, image, definition, elapsedSeconds, x, y, width, height) {
  if (!ctx || typeof ctx.drawImage !== "function") throw new TypeError("A drawable canvas context is required");
  if (!image) throw new TypeError("A sprite image or frame sequence is required");
  const frame = getSpriteFrameRect(definition, elapsedSeconds);
  if (Array.isArray(image)) {
    const selected = image[frame.index];
    if (!selected) throw new RangeError("Sprite frame sequence is incomplete");
    const naturalWidth = selected.naturalWidth || width;
    const naturalHeight = selected.naturalHeight || height;
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    ctx.drawImage(selected, x + (width - drawWidth) / 2, y + height - drawHeight, drawWidth, drawHeight);
  } else ctx.drawImage(image, frame.sx, frame.sy, frame.sw, frame.sh, x, y, width, height);
  return frame;
}
