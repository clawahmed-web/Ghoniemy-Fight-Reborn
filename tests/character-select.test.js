import test from "node:test";
import assert from "node:assert/strict";
import { updateFighterSelectionPreview } from "../src/systems/character-select.js";

function createDocument(values = {}) {
  const nodes = new Map();
  return {
    nodes,
    getElementById(id) {
      if (id in values) return { value: values[id] };
      if (!nodes.has(id)) nodes.set(id, { textContent: "", style: {} });
      return nodes.get(id);
    }
  };
}

test("updates both selected fighter names, roles and stat bars", () => {
  const documentRef = createDocument({ "select-p1": "volt", "select-p2": "onyx" });
  const selected = updateFighterSelectionPreview(documentRef);
  const nodes = documentRef.nodes;
  assert.deepEqual(selected.map(fighter => fighter.id), ["volt", "onyx"]);
  assert.equal(nodes.get("preview-p1-name").textContent, "VOLT");
  assert.equal(nodes.get("preview-p2-role").textContent, "Heavy fighter");
  assert.equal(nodes.get("preview-p1-health-value").textContent, "92");
  assert.equal(nodes.get("preview-p2-speed-value").textContent, "215");
  assert.equal(nodes.get("preview-p1-attacks").textContent, "Punch 5 · Kick 8 · Special Attacks 12");
  assert.equal(nodes.get("preview-p2-attacks").textContent, "Punch 7 · Kick 11 · Special Attacks 17");
  assert.equal(nodes.get("preview-p1-health").style.width, "76.66666666666667%");
  assert.equal(nodes.get("preview-p2-speed").style.width, "71.66666666666667%");
});

test("shows Ghoniemy's total three-shot Special Attacks damage with exact move labels", () => {
  const documentRef = createDocument({ "select-p1": "ghoniemy", "select-p2": "ember" });
  updateFighterSelectionPreview(documentRef);
  assert.equal(documentRef.nodes.get("preview-p1-attacks").textContent, "Punch 11 · Kick 16 · Special Attacks 24");
  assert.equal(documentRef.nodes.get("preview-p2-attacks").textContent, "Punch 6 · Kick 9 · Special Attacks 14");
});

test("uses roster defaults when select controls are missing", () => {
  const documentRef = { getElementById: () => null };
  const selected = updateFighterSelectionPreview(documentRef);
  assert.deepEqual(selected.map(fighter => fighter.id), ["ember", "onyx"]);
});
