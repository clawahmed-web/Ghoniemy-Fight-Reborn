import test from "node:test";
import assert from "node:assert/strict";
import { InputManager } from "../src/input.js";

function withWindow(run) {
  const previous = globalThis.window;
  const listeners = new Map();
  globalThis.window = {
    addEventListener(name, handler) { listeners.set(name, handler); },
    emit(name, event = {}) { listeners.get(name)?.(event); }
  };
  try { run(globalThis.window); }
  finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
}

test("releasing touch does not clear the same key held by keyboard", () => {
  withWindow(win => {
    const input = new InputManager();
    win.emit("keydown", { key: "f", preventDefault() {} });
    input.press("f", "touch");
    input.release("f", "touch");
    assert.equal(input.isDown("f"), true);
    win.emit("keyup", { key: "f" });
    assert.equal(input.isDown("f"), false);
  });
});

test("releasing keyboard does not clear the same key held by touch", () => {
  withWindow(win => {
    const input = new InputManager();
    input.press("g", "touch");
    win.emit("keydown", { key: "g", preventDefault() {} });
    win.emit("keyup", { key: "g" });
    assert.equal(input.isDown("g"), true);
    input.release("g", "touch");
    assert.equal(input.isDown("g"), false);
  });
});

test("keyboard blur clears keyboard ownership but preserves active touch", () => {
  withWindow(win => {
    const input = new InputManager();
    input.press("h", "touch");
    win.emit("keydown", { key: "h", preventDefault() {} });
    win.emit("blur");
    assert.equal(input.isDown("h"), true);
    input.release("h", "touch");
    assert.equal(input.isDown("h"), false);
  });
});

test("clear removes every input source", () => {
  withWindow(() => {
    const input = new InputManager();
    input.press("a", "keyboard");
    input.press("a", "touch");
    input.clear();
    assert.equal(input.isDown("a"), false);
  });
});
