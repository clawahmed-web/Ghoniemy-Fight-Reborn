import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const spec = readFileSync(new URL("../GAMEPLAY_SPEC.md", import.meta.url), "utf8");

const approvedNamedRoster = [
  "Ghoniemy",
  "Mahmoud",
  "Ali",
  "Yahya",
  "Menna",
  "Nadine",
  "Yasmin",
  "Evil Yasmin",
  "Dead Mahmoud"
];

test("gameplay specification preserves the nine defined character identities", () => {
  const rosterSection = spec.split("## Official roster")[1]?.split("## Character-specific rules")[0];
  assert.ok(rosterSection, "official roster section must exist");

  const tableNames = rosterSection
    .split("\n")
    .filter(line => line.startsWith("|") && !line.includes("---") && !line.includes("Character |"))
    .map(line => line.split("|")[1].trim());

  assert.deepEqual(tableNames, approvedNamedRoster);
});

test("Grandma Yasmin remains in the ten-character roster without invented gameplay values", () => {
  const rosterSection = spec.split("## Official roster")[1]?.split("## Character-specific rules")[0];
  assert.match(rosterSection, /roster contains ten characters/i);
  assert.match(rosterSection, /Grandma Yasmin has been added to the roster/i);
  assert.match(rosterSection, /gameplay definition is pending user input/i);
  assert.doesNotMatch(rosterSection, /\| Grandma Yasmin \|/);
});

test("canonical attack columns remain Punch, Kick and Special", () => {
  const rosterSection = spec.split("## Official roster")[1]?.split("## Character-specific rules")[0];
  assert.match(rosterSection, /\| Character \| Health \| Armor \| Punch \| Kick \| Special \|/);
});


const entrypoint = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("required match modes and CPU difficulty choices remain available in setup", () => {
  assert.ok(entrypoint.includes('<option value="local">LOCAL TWO PLAYERS</option>'));
  assert.ok(entrypoint.includes('<option value="ai">PLAYER VS CPU</option>'));

  const difficultyStart = entrypoint.indexOf('<select id="difficulty">');
  const difficultyEnd = entrypoint.indexOf("</select>", difficultyStart);
  assert.ok(difficultyStart >= 0 && difficultyEnd > difficultyStart, "CPU difficulty selector must exist");
  const difficultyMarkup = entrypoint.slice(difficultyStart, difficultyEnd);
  assert.ok(difficultyMarkup.includes('<option value="easy">EASY</option>'));
  assert.ok(difficultyMarkup.includes('<option value="normal" selected>NORMAL</option>'));
  assert.ok(difficultyMarkup.includes('<option value="hard">HARD</option>'));
});
