const LIFETIME = 0.22;

export function createImpactFeedback() {
  return { effects: [] };
}

export function addImpact(feedback, { x, y, blocked = false }) {
  if (!feedback || !Array.isArray(feedback.effects) || !Number.isFinite(x) || !Number.isFinite(y)) {
    throw new TypeError("Impact feedback and finite coordinates are required");
  }
  feedback.effects.push({ x, y, age: 0, blocked: Boolean(blocked) });
}

export function updateImpactFeedback(feedback, dt) {
  if (!feedback || !Array.isArray(feedback.effects)) throw new TypeError("Impact feedback is required");
  if (!Number.isFinite(dt) || dt < 0) throw new RangeError("dt must be non-negative");
  for (const effect of feedback.effects) effect.age += dt;
  feedback.effects = feedback.effects.filter(effect => effect.age < LIFETIME);
}

export function drawImpactFeedback(ctx, feedback) {
  if (!ctx || !feedback || !Array.isArray(feedback.effects)) throw new TypeError("Canvas context and impact feedback are required");
  for (const effect of feedback.effects) {
    const progress = effect.age / LIFETIME;
    const radius = 10 + progress * 34;
    const alpha = 1 - progress;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = effect.blocked ? "#8bd8ff" : "#ffe19a";
    ctx.lineWidth = effect.blocked ? 3 : 5;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3 + progress * 0.45;
      const inner = radius * 0.55;
      const outer = radius + 9;
      ctx.beginPath();
      ctx.moveTo(effect.x + Math.cos(angle) * inner, effect.y + Math.sin(angle) * inner);
      ctx.lineTo(effect.x + Math.cos(angle) * outer, effect.y + Math.sin(angle) * outer);
      ctx.stroke();
    }
    ctx.restore();
  }
}
