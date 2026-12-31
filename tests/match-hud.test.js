import test from "node:test";
import assert from "node:assert/strict";
import { createMatch } from "../src/systems/match-controller.js";
import { getMatchHudState } from "../src/systems/match-hud.js";

test("reports health percentages, round and wins for both fighters", () => {
  const match = createMatch();
  match.fighters[0].health = 75;
  match.fighters[1].health = 25;
  match.roundWins["player-1"] = 1;
  const state = getMatchHudState(match);
  assert.equal(state.roundText, "ROUND 1");
  assert.equal(state.firstHealth, 75);
  assert.equal(state.secondHealth, 25);
  assert.equal(state.firstWins, 1);
  assert.equal(state.secondWins, 0);
});

test("clamps health values and reports round-over and match completion", () => {
  const match = createMatch();
  match.fighters[0].health = 120;
  match.fighters[1].health = -5;
  match.status = "round-over";
  let state = getMatchHudState(match);
  assert.equal(state.firstHealth, 100);
  assert.equal(state.secondHealth, 0);
  assert.match(state.statusText, /press Enter/);
  match.status = "complete";
  match.winnerId = "player-2";
  state = getMatchHudState(match);
  assert.equal(state.matchComplete, true);
  assert.equal(state.statusText, "player-2 wins the match");
});

test("rejects invalid match input", () => {
  assert.throws(() => getMatchHudState(null), /two fighters/);
});
