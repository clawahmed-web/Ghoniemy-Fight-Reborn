const PALETTE = Object.freeze({
  "player-1": Object.freeze({ core: "#ef8c68", glow: "#e85b4d" }),
  "player-2": Object.freeze({ core: "#75c7e8", glow: "#438bd0" })
});

export function drawFighterMarkers(ctx, fighters, { groundY = 430, showLabels = true } = {}) {
  if (!ctx || !Array.isArray(fighters)) throw new TypeError("Canvas context and fighter list are required");
  for (let index = 0; index < fighters.length; index += 1) {
    const fighter = fighters[index];
    if (!fighter || !Number.isFinite(fighter.x)) continue;
    const palette = PALETTE[fighter.id] ?? (index % 2
      ? { core: "#75c7e8", glow: "#438bd0" }
      : { core: "#ef8c68", glow: "#e85b4d" });
    const active = fighter.action !== "idle";
    const blocked = fighter.blocking;
    const defeated = fighter.defeated;
    const x = fighter.x;
    const y = groundY;

    ctx.save();
    ctx.globalAlpha = defeated ? 0.35 : 1;
    ctx.fillStyle = "#050a12aa";
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = blocked ? "#e8bd62" : palette.glow;
    ctx.lineWidth = active ? 3 : 2;
    ctx.globalAlpha *= active ? 0.95 : 0.7;
    ctx.beginPath();
    ctx.arc(x, y - 34, blocked ? 31 : 25, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = defeated ? 0.35 : 1;
    ctx.fillStyle = palette.core;
    ctx.beginPath();
    ctx.arc(x, y - 34, blocked ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.glow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x, y - 4);
    ctx.stroke();

    if (showLabels) {
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4f2ed";
      ctx.fillText(index === 0 ? "PLAYER 1 · ART SLOT" : "PLAYER 2 · ART SLOT", x, y - 78);
      if (active) {
        ctx.font = "10px system-ui, sans-serif";
        ctx.fillStyle = "#e8bd62";
        ctx.fillText(fighter.action.toUpperCase(), x, y - 94);
      }
    }
    ctx.restore();
  }
}
