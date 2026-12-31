import test from "node:test";
import assert from "node:assert/strict";
import { createMatch, recordRoundResult, resetRound, resetMatch, updateRoundPresentation } from "../src/systems/match-controller.js";

test("creates a two-fighter match with configurable round target", () => {
  const match = createMatch({ roundsToWin: 3 });
  assert.equal(match.fighters.length, 2);
  assert.equal(match.roundsToWin, 3);
  assert.equal(match.status, "active");
  assert.equal(match.roundWins["player-1"], 0);
});

test("rejects invalid fighter setup and round target", () => {
  assert.throws(() => createMatch({ fighterIds: ["same", "same"] }), /distinct/);
  assert.throws(() => createMatch({ roundsToWin: 0 }), /positive integer/);
});

test("records a round and resets fighter state for the next round", () => {
  const match = createMatch();
  match.fighters[0].health = 12;
  match.fighters[1].x = 810;
  match.fighters[1].blocking = true;
  assert.equal(recordRoundResult(match, "player-1"), true);
  assert.equal(match.status, "round-over");
  assert.equal(resetRound(match), true);
  assert.equal(match.roundNumber, 2);
  assert.equal(match.fighters[0].health, 100);
  assert.equal(match.fighters[1].x, 720);
  assert.equal(match.fighters[1].blocking, false);
  assert.equal(match.status, "active");
});

test("ends the match at the configured wins and rejects another round result", () => {
  const match = createMatch({ roundsToWin: 1 });
  assert.equal(recordRoundResult(match, "player-2"), true);
  assert.equal(match.status, "complete");
  assert.equal(match.winnerId, "player-2");
  assert.equal(recordRoundResult(match, "player-1"), false);
  assert.equal(resetRound(match), false);
});

test("full reset clears score and restores both fighters", () => {
  const match = createMatch({ roundsToWin: 1 });
  recordRoundResult(match, "player-1");
  assert.equal(resetMatch(match), true);
  assert.equal(match.roundNumber, 1);
  assert.equal(match.roundWins["player-1"], 0);
  assert.equal(match.winnerId, null);
  assert.equal(match.status, "active");
  assert.equal(match.fighters[0].health, 100);
});

test("rejects a winner outside the match", () => {
  const match = createMatch();
  assert.throws(() => recordRoundResult(match, "unknown"), /fighter in this match/);
});


test("marks winner and loser for terminal sprite routing at round end", () => {
  const match = createMatch();
  assert.equal(recordRoundResult(match, "player-2"), true);
  assert.equal(match.fighters[1].victorious, true);
  assert.equal(match.fighters[1].defeated, false);
  assert.equal(match.fighters[0].defeated, true);
  assert.equal(match.fighters[0].victorious, false);
  assert.equal(match.fighters[0].action, "idle");
  assert.equal(match.fighters[1].action, "idle");
});

test("clears victory and defeat presentation flags on round and match reset", () => {
  const match = createMatch({ roundsToWin: 1 });
  recordRoundResult(match, "player-1");
  assert.equal(match.fighters[0].victorious, true);
  assert.equal(match.fighters[1].defeated, true);
  assert.equal(resetMatch(match), true);
  assert.equal(match.fighters[0].victorious, false);
  assert.equal(match.fighters[1].defeated, false);
});


test("clears stale hitstun, hit counters, and crouch pose on round reset", () => {
  const match = createMatch();
  const fighter = match.fighters[0];
  fighter.hitstun = 0.12;
  fighter.hitThisAction = true;
  fighter.hitCountThisAction = 2;
  fighter.pose = "crouch";
  assert.equal(recordRoundResult(match, "player-2"), true);
  assert.equal(resetRound(match), true);
  assert.equal(fighter.hitstun, 0);
  assert.equal(fighter.hitThisAction, false);
  assert.equal(fighter.hitCountThisAction, 0);
  assert.equal(fighter.pose, "stand");
});

test("clears stale combat state on full match reset", () => {
  const match = createMatch({ roundsToWin: 1 });
  const fighter = match.fighters[0];
  fighter.hitstun = 0.1;
  fighter.hitCountThisAction = 3;
  fighter.pose = "crouch";
  assert.equal(recordRoundResult(match, "player-1"), true);
  assert.equal(resetMatch(match), true);
  assert.equal(fighter.hitstun, 0);
  assert.equal(fighter.hitCountThisAction, 0);
  assert.equal(fighter.pose, "stand");
});


test("advances victory and defeat animation clocks after a round ends", () => {
  const match = createMatch();
  assert.equal(recordRoundResult(match, "player-1"), true);
  assert.equal(updateRoundPresentation(match, 0.1), true);
  assert.equal(match.fighters[0].actionTime, 0.1);
  assert.equal(match.fighters[1].actionTime, 0.1);
  assert.equal(updateRoundPresentation(match, 0.05), true);
  assert.ok(Math.abs(match.fighters[0].actionTime - 0.15) < 1e-9);
  assert.ok(Math.abs(match.fighters[1].actionTime - 0.15) < 1e-9);
  assert.equal(resetRound(match), true);
  assert.equal(updateRoundPresentation(match, 0.1), false);
  assert.equal(match.fighters[0].actionTime, 0);
  assert.equal(match.fighters[1].actionTime, 0);
});

test("advances terminal animation clocks after the match is complete", () => {
  const match = createMatch({ roundsToWin: 1 });
  assert.equal(recordRoundResult(match, "player-2"), true);
  assert.equal(match.status, "complete");
  assert.equal(updateRoundPresentation(match, 0.2), true);
  assert.equal(match.fighters[1].actionTime, 0.2);
  assert.equal(match.fighters[0].actionTime, 0.2);
  assert.throws(() => updateRoundPresentation(match, -0.1), /non-negative/);
});

test("does not advance terminal clocks for ordinary active matches", () => {
  const match = createMatch();
  assert.equal(updateRoundPresentation(match, 0.1), false);
  assert.equal(match.fighters[0].actionTime, 0);
  assert.equal(match.fighters[1].actionTime, 0);
});
