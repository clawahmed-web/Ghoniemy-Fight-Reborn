import { createFighter } from "./combat.js";

function resetFighter(fighter, x, maxHealth) {
  fighter.x = x;
  fighter.y = 0;
  fighter.vx = 0;
  fighter.health = maxHealth;
  fighter.maxHealth = maxHealth;
  fighter.action = "idle";
  fighter.actionTime = 0;
  fighter.cooldown = 0;
  fighter.hitThisAction = false;
  fighter.blocking = false;
  fighter.defeated = false;\n  fighter.victorious = false;
}

export function createMatch({
  fighterIds = ["player-1", "player-2"],
  spawnPositions = [240, 720],
  maxHealth = 100,
  roundsToWin = 2,
  arenaBounds = { minX: 40, maxX: 920 }
} = {}) {
  if (!Array.isArray(fighterIds) || fighterIds.length !== 2 ||
      !fighterIds.every(id => typeof id === "string" && id.length > 0) ||
      fighterIds[0] === fighterIds[1]) {
    throw new TypeError("A match requires two distinct fighter IDs");
  }
  if (!Array.isArray(spawnPositions) || spawnPositions.length !== 2 ||
      !spawnPositions.every(Number.isFinite) || spawnPositions[0] >= spawnPositions[1]) {
    throw new RangeError("Two ordered finite spawn positions are required");
  }
  if (!Number.isInteger(roundsToWin) || roundsToWin < 1) {
    throw new RangeError("roundsToWin must be a positive integer");
  }

  const fighters = fighterIds.map((id, index) => createFighter({
    id, x: spawnPositions[index], maxHealth, bounds: arenaBounds, facing: index === 0 ? 1 : -1
  }));

  return {
    fighters,
    fighterIds: [...fighterIds],
    spawnPositions: [...spawnPositions],
    maxHealth,
    roundsToWin,
    roundNumber: 1,
    roundWins: Object.fromEntries(fighterIds.map(id => [id, 0])),
    status: "active",
    winnerId: null
  };
}

export function recordRoundResult(match, winnerId) {
  if (!match || match.status !== "active") return false;
  if (!match.fighterIds.includes(winnerId)) throw new RangeError("Winner must be a fighter in this match");
  match.roundWins[winnerId] += 1;\n  for (const fighter of match.fighters) {\n    fighter.victorious = fighter.id === winnerId;\n    fighter.defeated = fighter.id !== winnerId;\n    fighter.action = "idle";\n    fighter.actionTime = 0;\n    fighter.vx = 0;\n    fighter.blocking = false;\n  }
  if (match.roundWins[winnerId] >= match.roundsToWin) {
    match.status = "complete";
    match.winnerId = winnerId;
  } else {
    match.status = "round-over";
  }
  return true;
}

export function resetRound(match) {
  if (!match || match.status !== "round-over") return false;
  match.roundNumber += 1;
  match.fighters.forEach((fighter, index) =>
    resetFighter(fighter, match.spawnPositions[index], match.maxHealth)
  );
  match.status = "active";
  return true;
}

export function resetMatch(match) {
  if (!match) return false;
  match.fighters.forEach((fighter, index) =>
    resetFighter(fighter, match.spawnPositions[index], match.maxHealth)
  );
  match.roundNumber = 1;
  match.fighterIds.forEach(id => { match.roundWins[id] = 0; });
  match.status = "active";
  match.winnerId = null;
  return true;
}
