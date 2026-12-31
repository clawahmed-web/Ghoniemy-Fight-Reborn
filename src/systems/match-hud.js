export function getMatchHudState(match) {
  if (!match || !Array.isArray(match.fighters) || match.fighters.length !== 2) {
    throw new TypeError("A match with two fighters is required");
  }
  const [first, second] = match.fighters;
  const health = fighter => {
    const maximum = Number.isFinite(fighter.maxHealth) && fighter.maxHealth > 0 ? fighter.maxHealth : 1;
    const current = Number.isFinite(fighter.health) ? fighter.health : 0;
    return Math.max(0, Math.min(100, (current / maximum) * 100));
  };
  const statusText = match.status === "complete"
    ? `${match.winnerId} wins the match`
    : match.status === "round-over"
      ? "Round over — press Enter to continue"
      : "Fight in progress";
  return {
    roundText: `ROUND ${match.roundNumber}`,
    firstHealth: health(first),
    secondHealth: health(second),
    firstWins: match.roundWins[first.id] ?? 0,
    secondWins: match.roundWins[second.id] ?? 0,
    statusText,
    matchComplete: match.status === "complete"
  };
}
