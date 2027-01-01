import test from "node:test";
import assert from "node:assert/strict";
import { bindTouchControls } from "../src/systems/touch-controls.js";

function makeButton(key) {
  const listeners = new Map();
  const classes = new Set();
  return {
    dataset: { gameKey: key },
    listeners,
    classList: { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) },
    attributes: {},
    addEventListener(name, fn) { listeners.set(name, fn); },
    removeEventListener(name) { listeners.delete(name); },
    setAttribute(name, value) { this.attributes[name] = value; },
    fire(name, pointerId = 1) { listeners.get(name)?.({ pointerId, preventDefault() {} }); }
  };
}

function setup() {
  const button = makeButton("f");
  const pressed = new Set();
  const input = { press: key => pressed.add(key), release: key => pressed.delete(key) };
  const root = { querySelectorAll: () => [button] };
  return { button, pressed, input, root };
}

test("touch press and release map to held game input", () => {
  const { button, pressed, input, root } = setup();
  bindTouchControls(input, root);
  button.fire("pointerdown");
  assert.equal(pressed.has("f"), true);
  assert.equal(button.attributes["aria-pressed"], "true");
  assert.equal(button.classList.contains("is-pressed"), true);
  button.fire("pointerup");
  assert.equal(pressed.has("f"), false);
  assert.equal(button.attributes["aria-pressed"], "false");
});

test("pointer cancellation releases a held action", () => {
  const { button, pressed, input, root } = setup();
  bindTouchControls(input, root);
  button.fire("pointerdown", 7);
  button.fire("pointercancel", 7);
  assert.equal(pressed.has("f"), false);
});

test("cleanup removes listeners and releases active input", () => {
  const { button, pressed, input, root } = setup();
  const cleanup = bindTouchControls(input, root);
  button.fire("pointerdown");
  cleanup();
  assert.equal(pressed.has("f"), false);
  assert.equal(button.listeners.size, 0);
});

test("requires an input manager and a queryable root", () => {
  assert.throws(() => bindTouchControls({}, {}), /required/);
});

test("a different pointer cannot release another pointer's held action", () => {
  const { button, pressed, input, root } = setup();
  bindTouchControls(input, root);
  button.fire("pointerdown", 7);
  button.fire("pointerup", 8);
  assert.equal(pressed.has("f"), true);
  assert.equal(button.attributes["aria-pressed"], "true");
  button.fire("pointerup", 7);
  assert.equal(pressed.has("f"), false);
  assert.equal(button.attributes["aria-pressed"], "false");
});
