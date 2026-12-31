import { getTemporaryFighter } from "./temporary-roster.js";

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = String(value);
}

function setBar(id, value, max) {
  const node = document.getElementById(id);
  if (node) node.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`;
}

export function updateFighterSelectionPreview(documentRef = document) {
  const firstId = documentRef.getElementById("select-p1")?.value ?? "ember";
  const secondId = documentRef.getElementById("select-p2")?.value ?? "onyx";
  const fighters = [getTemporaryFighter(firstId), getTemporaryFighter(secondId)];
  fighters.forEach((fighter, index) => {
    const side = index + 1;
    setText(`preview-p${side}-name`, fighter.name);
    setText(`preview-p${side}-role`, fighter.subtitle);
    setText(`preview-p${side}-health-value`, fighter.maxHealth);
    setText(`preview-p${side}-speed-value`, fighter.speed);
    setBar(`preview-p${side}-health`, fighter.maxHealth, 120);
    setBar(`preview-p${side}-speed`, fighter.speed, 300);
  });
  return fighters;
}
