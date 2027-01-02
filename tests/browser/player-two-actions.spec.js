import { test, expect } from "@playwright/test";

test("local Player 2 can Block and land a Punch", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await expect(page.locator("#mode-select")).not.toBeVisible();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.controls.aiControlled)).toBe(false);

  // Player 2's configured Block key is ArrowDown.
  await page.locator("#game").focus();
  await page.keyboard.down("ArrowDown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(true);
  await page.keyboard.up("ArrowDown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(false);

  // Put the fighters inside Player 2's facing/range and confirm a real J-key Punch hit.
  await page.evaluate(() => {
    const [first, second] = window.GhoniemyFoundation.match.fighters;
    first.x = 450;
    second.x = 500;
    first.y = 0;
    second.y = 0;
    first.vx = 0;
    second.vx = 0;
    first.health = first.maxHealth;
    first.defeated = false;
    second.action = "idle";
    second.actionTime = 0;
    second.cooldown = 0;
    second.hitstun = 0;
    second.blocking = false;
    window.GhoniemyFoundation.input.clear();
    window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
  });

  const beforeState = await page.evaluate(() => ({
    health: window.GhoniemyFoundation.match.fighters[0].health,
    x: window.GhoniemyFoundation.match.fighters[0].x
  }));
  await page.keyboard.down("j");
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].health),
    { timeout: 1500 }
  ).toBeLessThan(beforeState.health);
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x),
    { timeout: 1500 }
  ).toBeLessThan(beforeState.x);
  await page.keyboard.up("j");

  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("j"))).toBe(false);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("local Player 2 Kick and Special Attacks both resolve hits", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.controls.aiControlled)).toBe(false);

  async function preparePlayerTwoHit() {
    await page.evaluate(() => {
      const [first, second] = window.GhoniemyFoundation.match.fighters;
      first.x = 450;
      second.x = 500;
      first.y = 0;
      second.y = 0;
      first.vx = 0;
      second.vx = 0;
      first.health = first.maxHealth;
      first.defeated = false;
      first.hitstun = 0;
      second.action = "idle";
      second.actionTime = 0;
      second.cooldown = 0;
      second.hitstun = 0;
      second.blocking = false;
      second.hitThisAction = false;
      second.hitCountThisAction = 0;
      window.GhoniemyFoundation.input.clear();
      window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
    });
    return page.evaluate(() => ({
      health: window.GhoniemyFoundation.match.fighters[0].health,
      x: window.GhoniemyFoundation.match.fighters[0].x
    }));
  }

  for (const [key, move] of [["k", "Kick"], ["l", "Special Attacks"]]) {
    const beforeState = await preparePlayerTwoHit();
    await page.keyboard.down(key);
    await expect.poll(
      () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].health),
      { timeout: 1800 }
    ).toBeLessThan(beforeState.health);
    await expect.poll(
      () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x),
      { timeout: 1800 }
    ).toBeLessThan(beforeState.x);
    await page.keyboard.up(key);
    await expect.poll(() => page.evaluate(pressedKey => window.GhoniemyFoundation.input.isDown(pressedKey), key)).toBe(false);
    console.log(`Player 2 ${move} resolved a hit`);
  }

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("local Player 2 touch controls operate jump, crouch, block, kick and special attacks", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  const playerTwoDeck = page.locator("#touch-player-two");
  await expect(playerTwoDeck).toBeVisible();

  let nextPointerId = 101;
  const activePointers = new Map();
  async function touch(key, phase) {
    const button = playerTwoDeck.locator(`[data-game-key="${key}"]`);
    await expect(button).toBeVisible();
    if (phase === "pointerdown") activePointers.set(key, nextPointerId++);
    const pointerId = activePointers.get(key);
    await button.dispatchEvent(phase, {
      pointerId,
      pointerType: "touch",
      isPrimary: true,
      bubbles: true,
      cancelable: true
    });
    if (phase === "pointerup" || phase === "pointercancel") activePointers.delete(key);
    return button;
  }

  await touch("arrowup", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].pose)).toBe("jump");
  await touch("arrowup", "pointerup");

  await touch("m", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].pose)).toBe("crouch");
  await touch("m", "pointerup");

  await touch("arrowdown", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(true);
  await touch("arrowdown", "pointerup");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(false);

  for (const [key, move] of [["k", "Kick"], ["l", "Special Attacks"]]) {
    await page.evaluate(() => {
      const [first, second] = window.GhoniemyFoundation.match.fighters;
      first.x = 450;
      second.x = 500;
      first.y = 0;
      second.y = 0;
      first.vx = 0;
      second.vx = 0;
      first.health = first.maxHealth;
      first.defeated = false;
      first.hitstun = 0;
      second.action = "idle";
      second.actionTime = 0;
      second.cooldown = 0;
      second.hitstun = 0;
      second.blocking = false;
      second.hitThisAction = false;
      second.hitCountThisAction = 0;
      window.GhoniemyFoundation.input.clear();
      window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
    });
    const beforeHealth = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].health);
    await touch(key, "pointerdown");
    await expect.poll(
      () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].health),
      { timeout: 1800 }
    ).toBeLessThan(beforeHealth);
    await touch(key, "pointerup");
    await expect.poll(() => page.evaluate(pressedKey => window.GhoniemyFoundation.input.isDown(pressedKey), key)).toBe(false);
    console.log(`Player 2 touch ${move} resolved a hit`);
  }

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("Player 1 and Player 2 touch movement independently changes both live fighter positions", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  const p1Right = page.locator('#touch-controls [data-game-key="d"]');
  const p2Left = page.locator('#touch-player-two [data-game-key="arrowleft"]');
  await expect(p1Right).toBeVisible();
  await expect(p2Left).toBeVisible();

  await page.evaluate(() => {
    const [first, second] = window.GhoniemyFoundation.match.fighters;
    first.x = 300;
    second.x = 660;
    first.y = 0;
    second.y = 0;
    first.vx = 0;
    second.vx = 0;
    window.GhoniemyFoundation.input.clear();
    window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
  });

  const before = await page.evaluate(() => ({
    p1: window.GhoniemyFoundation.match.fighters[0].x,
    p2: window.GhoniemyFoundation.match.fighters[1].x
  }));

  await p1Right.dispatchEvent("pointerdown", {
    pointerId: 201, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await p2Left.dispatchEvent("pointerdown", {
    pointerId: 202, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });

  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x),
    { timeout: 1800 }
  ).toBeGreaterThan(before.p1 + 5);
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x),
    { timeout: 1800 }
  ).toBeLessThan(before.p2 - 5);

  await p2Left.dispatchEvent("pointerup", {
    pointerId: 202, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(false);
  await page.waitForTimeout(120);
  const afterP2Release = await page.evaluate(() => ({
    p1: window.GhoniemyFoundation.match.fighters[0].x,
    p2: window.GhoniemyFoundation.match.fighters[1].x
  }));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x), {
    timeout: 1200
  }).toBeGreaterThan(afterP2Release.p1 + 5);
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x), {
    timeout: 500
  }).toBeCloseTo(afterP2Release.p2, 0);

  await p1Right.dispatchEvent("pointerup", {
    pointerId: 201, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: false, p2: false });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("Player 2 touch controls retain multi-pointer ownership through release and cancellation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  const moveLeft = page.locator('#touch-player-two [data-game-key="arrowleft"]');
  await expect(moveLeft).toBeVisible();
  const pointer = (type, pointerId) => moveLeft.dispatchEvent(type, {
    pointerId,
    pointerType: "touch",
    isPrimary: pointerId === 301,
    bubbles: true,
    cancelable: true
  });

  await pointer("pointerdown", 301);
  await pointer("pointerdown", 302);
  await expect(moveLeft).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(true);

  await pointer("pointerup", 301);
  await expect(moveLeft).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(true);

  await pointer("pointercancel", 302);
  await expect(moveLeft).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(false);

  await pointer("pointerdown", 303);
  await expect(moveLeft).toHaveAttribute("aria-pressed", "true");
  await pointer("lostpointercapture", 303);
  await expect(moveLeft).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(false);
});


test("touch state resets when leaving a match and controls work after starting again", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  const p1Right = page.locator('#touch-controls [data-game-key="d"]');
  const p2Left = page.locator('#touch-player-two [data-game-key="arrowleft"]');
  await p1Right.dispatchEvent("pointerdown", {
    pointerId: 401, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await p2Left.dispatchEvent("pointerdown", {
    pointerId: 402, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: true, p2: true });

  await page.locator("#back-setup").click();
  await expect(p1Right).toHaveAttribute("aria-pressed", "false");
  await expect(p2Left).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: false, p2: false });

  await page.locator("#start-match").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect(p2Left).toBeVisible();
  await p2Left.dispatchEvent("pointerdown", {
    pointerId: 403, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(true);
  await p2Left.dispatchEvent("pointerup", {
    pointerId: 403, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("arrowleft"))).toBe(false);
});


test("hidden tab clears both players' touch keys and pressed feedback without restoring stale presses", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  const p1Right = page.locator('#touch-controls [data-game-key="d"]');
  const p2Left = page.locator('#touch-player-two [data-game-key="arrowleft"]');
  await p1Right.dispatchEvent("pointerdown", {
    pointerId: 501, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await p2Left.dispatchEvent("pointerdown", {
    pointerId: 502, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true
  });
  await expect(p1Right).toHaveAttribute("aria-pressed", "true");
  await expect(p2Left).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: true, p2: true });

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(false);
  await expect(p1Right).toHaveAttribute("aria-pressed", "false");
  await expect(p2Left).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: false, p2: false });

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(true);
  await expect(p1Right).toHaveAttribute("aria-pressed", "false");
  await expect(p2Left).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: false, p2: false });
});
