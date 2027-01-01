import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

function idsIn(source) {
  return [...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
}

test("HTML contains every literal element ID requested by the browser entrypoint", () => {
  const htmlIds = new Set(idsIn(html));
  const requestedIds = [...main.matchAll(/\$\("([^"]+)"\)/g)].map(match => match[1]);
  const missing = [...new Set(requestedIds)].filter(id => !htmlIds.has(id));
  assert.deepEqual(missing, [], \`Missing HTML IDs referenced by src/main.js: \${missing.join(", ")}\`);
});

test("HTML does not declare duplicate IDs", () => {
  const ids = idsIn(html);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual([...new Set(duplicates)], [], \`Duplicate HTML IDs: \${[...new Set(duplicates)].join(", ")}\`);
});

test("required match, mode, difficulty and touch-control hooks remain present", () => {
  const requiredIds = [
    "select-p1", "select-p2", "mode-select", "difficulty", "start-match",
    "game", "p1-health", "p2-health", "continue-match", "touch-controls"
  ];
  const htmlIds = new Set(idsIn(html));
  for (const id of requiredIds) assert.equal(htmlIds.has(id), true, \`Missing required UI hook: \${id}\`);
  assert.match(html, /aria-label="Player 1 health"/);
  assert.match(html, /aria-label="Player 2 health"/);
});
