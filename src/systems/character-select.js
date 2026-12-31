import { getTemporaryFighter } from "./temporary-roster.js";

function setText(documentRef, id, value) {
  const node = documentRef.getElementById(id);
  if (node) node.textContent = String(value);
}

function setBar(documentRef, id, value, max) {
  const node = documentRef.getElementById(id);
  if (node) node.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`;
}

export function updateFighterSelectionPreview(documentRef = document) {
  const firstId = documentRef.getElementById("select-p1")?.value ?? "ember";
  const secondId = documentRef.getElementById("select-p2")?.value ?? "onyx";
  const fighters = [getTemporaryFighter(firstId), getTemporaryFighter(secondId)];
  fighters.forEach((fighter, index) => {
    const side = index + 1;
    setText(documentRef, `preview-p${side}-name`, fighter.name);
    setText(documentRef, `preview-p${side}-role`, fighter.subtitle);
    setText(documentRef, `preview-p${side}-health-value`, fighter.maxHealth);
    setText(documentRef, `preview-p${side}-speed-value`, fighter.speed);
    const attacks = fighter.definition.attacks;
    setText(documentRef, `preview-p${side}-attacks`, [attacks.Punch.damage, attacks.Kick.damage, attacks["Special Attacks"].damage].join(" / "));
    setBar(documentRef, `preview-p${side}-health`, fighter.maxHealth, 120);
    setBar(documentRef, `preview-p${side}-speed`, fighter.speed, 300);
  });
  return fighters;
}
