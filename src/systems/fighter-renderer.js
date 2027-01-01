import { getTemporaryFighter } from "./temporary-roster.js";
import { drawSpriteAnimation } from "./sprite-animation.js";

function strokePath(ctx, points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

function joint(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawLineDummy(ctx, fighter, index, groundY, time, style, action) {
  const moving = Math.abs(fighter.vx || 0) > 8 && action === "idle";
  const stride = moving ? Math.sin(time * 12 + index * Math.PI) * 13 : 0;
  const crouching = fighter.pose === "crouch" && action === "idle";
  const jumping = fighter.pose === "jump" && action === "idle";
  const lift = jumping ? Math.abs(Math.sin(time * 5 + index)) * 48 : 0;
  const punch = action === "Punch";
  const kick = action === "Kick";
  const block = action === "Block";
  const special = action === "Special Attacks";
  const hit = action === "Hit";
  const phase = Math.min(1, Math.max(0, (fighter.actionTime || 0) / (punch ? .24 : kick ? .34 : .5)));
  const reach = phase < .2 ? 0 : Math.sin(Math.min(1, (phase - .2) / .8) * Math.PI / 2);
  const bodyY = crouching ? -83 : -112;
  const headY = bodyY - 29;
  const lean = hit ? -10 : punch ? reach * 10 : 0;

  ctx.save();
  ctx.translate(fighter.x, groundY - lift);
  ctx.scale(fighter.facing || (index ? -1 : 1), crouching ? .78 : 1);
  ctx.globalAlpha = fighter.defeated ? .45 : 1;

  ctx.fillStyle = "#03071299";
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(lean, 0);
  const hip = [0, bodyY + 34];
  const shoulder = [0, bodyY - 15];
  const neck = [0, bodyY - 29];
  const leftFoot = [-18 - stride, -7];
  const rightFoot = [18 + stride, -7];
  const leftKnee = [-12 - stride * .5, bodyY + 13];
  const rightKnee = [12 + stride * .5, bodyY + 13];

  strokePath(ctx, [hip, leftKnee, leftFoot], style.accent, 8);
  strokePath(ctx, [hip, rightKnee, rightFoot], style.primary, 8);
  strokePath(ctx, [shoulder, hip], style.primary, 10);

  let rearElbow = [-25, bodyY - 2], rearHand = [-30, bodyY + 9];
  let frontElbow = [27, bodyY - 1], frontHand = [34, bodyY + 9];
  if (block) {
    rearElbow = [-27, bodyY - 27]; rearHand = [-20, bodyY - 42];
    frontElbow = [26, bodyY - 28]; frontHand = [19, bodyY - 44];
  } else if (punch) {
    frontElbow = [35 + reach * 15, bodyY - 16];
    frontHand = [42 + reach * 42, bodyY - 18];
  } else if (special) {
    frontElbow = [30 + reach * 8, bodyY - 28];
    frontHand = [38 + reach * 35, bodyY - 44];
  } else if (hit) {
    rearElbow = [-35, bodyY - 2]; rearHand = [-42, bodyY + 8];
    frontElbow = [34, bodyY + 2]; frontHand = [44, bodyY + 13];
  }

  strokePath(ctx, [shoulder, rearElbow, rearHand], style.accent, 7);
  strokePath(ctx, [shoulder, frontElbow, frontHand], style.secondary, 7);
  if (kick) {
    strokePath(ctx, [hip, [22 + reach * 16, bodyY + 23], [45 + reach * 42, bodyY + 8]], style.secondary, 9);
  }

  joint(ctx, neck[0], neck[1], 5, style.secondary);
  joint(ctx, 0, headY, 12, style.secondary);
  joint(ctx, hip[0], hip[1], 5, style.accent);
  joint(ctx, rearHand[0], rearHand[1], 4, style.secondary);
  joint(ctx, frontHand[0], frontHand[1], 4, style.secondary);
  ctx.restore();

  ctx.textAlign = "center";
  ctx.font = "bold 13px system-ui,sans-serif";
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 5;
  ctx.fillText(style.name, 0, -178);
  ctx.shadowBlur = 0;
  ctx.font = "10px system-ui,sans-serif";
  ctx.fillStyle = style.secondary;
  ctx.fillText(action !== "idle" ? action.toUpperCase() : crouching ? "CROUCH" : jumping ? "JUMP" : "TEST DUMMY", 0, -163);
  ctx.restore();
}

function drawFighter(ctx, fighter, index, groundY, time, assets) {
  const style = getTemporaryFighter(fighter.characterId);
  const action = fighter.defeated ? "Defeat" : fighter.victorious ? "Victory" :
    fighter.hitstun > 0 ? "Hit" : fighter.action || "idle";
  const animationName = action === "Punch" ? (fighter.characterId === "nadeen" ? "khodBox" : "punch") : action === "Kick" ? "kick" :
    action === "Block" ? "block" : action === "Special Attacks" ? (fighter.characterId === "nadeen" ? "ability" : "pistol") :
    action === "Hit" ? "hit" : action === "Victory" ? "victory" :
    action === "Defeat" ? "defeat" : fighter.pose === "jump" ? "jump" :
    fighter.pose === "crouch" ? "crouch" : Math.abs(fighter.vx || 0) > 8 ? (assets?.getSpriteSheet?.(fighter.characterId, "run") ? "run" : "walk") : "idle";
  const characterHasApprovedArt = Boolean(assets?.getSpriteSheet?.(fighter.characterId, "idle"));
  // Once a fighter has approved artwork, never replace a missing action clip with an invented line dummy.
  // Hold the approved idle pose until that specific action animation is supplied and approved.
  const sprite = assets?.getSpriteSheet?.(fighter.characterId, animationName) ??
    (characterHasApprovedArt ? assets.getSpriteSheet(fighter.characterId, "idle") : null);

  if (sprite) {
    const actionTimed = ["punch", "khodBox", "kick", "pistol", "ability", "hit", "victory", "defeat"].includes(animationName);
    const elapsed = actionTimed ? (fighter.actionTime || 0) : time;
    ctx.save();
    ctx.translate(fighter.x, groundY);
    ctx.scale(fighter.facing || (index ? -1 : 1), 1);
    drawSpriteAnimation(ctx, sprite.image, sprite.definition, elapsed, -48, -192, 96, 192);
    ctx.restore();
  } else {
    drawLineDummy(ctx, fighter, index, groundY, time, style, action);
  }
}

export function drawFighters(ctx, fighters, { groundY = 430, time = 0, assets = null } = {}) {
  if (!ctx || !Array.isArray(fighters)) throw new TypeError("Canvas context and fighter list are required");
  fighters.forEach((fighter, index) => {
    if (fighter && Number.isFinite(fighter.x)) drawFighter(ctx, fighter, index, groundY, time, assets);
  });
}
