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
  fighter.hitCountThisAction = 0;
  fighter.hitstun = 0;
  fighter.blocking = false;
  fighter.pose = "stand";
  fighter.defeated = false;
  fighter.victorious = false;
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
  match.roundWins[winnerId] += 1;
  for (const fighter of match.fighters) {
    fighter.victorious = fighter.id === winnerId;
    fighter.defeated = fighter.id !== winnerId;
    fighter.action = "idle";
    fighter.actionTime = 0;
    fighter.vx = 0;
    fighter.blocking = false;
  }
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


export function updateRoundPresentation(match, dt) {
  if (!match || !["round-over", "complete"].includes(match.status)) return false;
  if (!Number.isFinite(dt) || dt < 0) throw new RangeError("dt must be a non-negative number");
  for (const fighter of match.fighters) {
    if (fighter.victorious || fighter.defeated) {
      fighter.actionTime = (fighter.actionTime || 0) + dt;
    }
  }
  return true;
}
