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

test("canonical attack labels remain unchanged in the gameplay specification", () => {
  assert.match(spec, /Punch and kick base damage are character-specific/i);
  assert.match(spec, /Punch \+ Punch \+ Kick OR Punch \+ Kick \+ Punch/);
  assert.match(spec, /Punch, Kick, and Special Attacks/);
});
