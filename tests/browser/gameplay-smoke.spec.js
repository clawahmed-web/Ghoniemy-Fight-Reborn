import { test, expect } from "@playwright/test";

test("loads, selects fighters, starts a match, moves, attacks, ends a round and replays", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page).toHaveTitle("Ghoniemy Fight Reborn");
  await expect(page.locator("#setup")).toBeVisible();
  await expect(page.locator("#fighter-preview")).toBeVisible();
  await expect(page.locator(".setup-title p")).toContainText("Ghoniemy, Nadeen and Yasmin");
  await expect(page.locator(".setup-title p")).toContainText("Ember, Volt and Onyx");
  await page.locator("#select-p1").selectOption("nadeen");
  await page.locator("#select-p2").selectOption("ember");
  await expect(page.locator("#preview-p1-name")).toHaveText("NADEEN");
  await expect(page.locator("#preview-p2-name")).toHaveText("EMBER");

  await page.waitForFunction(() => Array.isArray(window.GhoniemySpriteLoadReport?.loaded));
  const spriteReport = await page.evaluate(() => window.GhoniemySpriteLoadReport);
  expect(spriteReport.failed).toEqual([]);
  expect(spriteReport.loaded).toHaveLength(22);
  expect(spriteReport.loaded.every(item => item.frames === 6)).toBe(true);
  expect(spriteReport.loaded.filter(item => item.id === "ghoniemy")).toHaveLength(10);
  expect(spriteReport.loaded.filter(item => item.id === "nadeen")).toHaveLength(7);
  expect(spriteReport.loaded.filter(item => item.id === "nadeen").flatMap(item => item.clips))
    .toEqual(expect.arrayContaining(["idle", "walk", "run", "khodBox", "kick", "victory", "ability"]));

  await expect(page.locator("#preview-p1-sprite")).toHaveAttribute("data-asset-state", "approved-sprite");
  await expect(page.locator("#preview-p1-sprite")).toHaveAttribute("data-character", "nadeen");
  await page.locator("#select-p1").selectOption("ghoniemy");
  await expect(page.locator("#preview-p1-sprite")).toHaveAttribute("data-character", "ghoniemy");
  await page.locator("#select-p1").selectOption("yasmin");
  await expect(page.locator("#preview-p1-sprite")).toHaveAttribute("data-character", "yasmin");
  await expect(page.locator("#preview-p1-sprite")).toHaveAttribute("data-asset-state", "approved-sprite");
  await page.locator("#select-p1").selectOption("nadeen");

  await page.locator("#start-match").click();
  await expect(page.locator("#setup")).toBeHidden();
  await expect(page.locator("#game-shell")).toBeVisible();
  await expect(page.locator("#round-label")).toHaveText("ROUND 1");
  await expect(page.locator("#p1-name")).toHaveText("NADEEN");
  await expect(page.locator("#p2-name")).toHaveText("EMBER");




  await page.locator("#back-setup").click();
  await page.locator("#open-gallery").click();
  await expect(page.locator("#character-gallery")).toBeVisible();
  await expect(page.locator(".gallery-animation").filter({ hasText: "PISTOL" })).toBeEnabled();
  await expect(page.locator(".gallery-animation").filter({ hasText: "ABILITY" })).toBeEnabled();
  await page.locator("#gallery-back").click();
  await page.locator("#start-match").click();

  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(true);
  await page.locator("#game").focus();
  const beforeMove = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x);
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(true);
  await page.waitForTimeout(250);
  const movementState = await page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const fighter = game.match.fighters[0];
    return {
      x: fighter.x,
      vx: fighter.vx,
      action: fighter.action,
      status: game.match.status,
      loopRunning: game.loop.running,
      updateCount: game.updateCount,
      aiControlled: game.controls.aiControlled,
      rightKey: game.controls.controls[0].right,
      speed: game.controls.moveSpeeds[0],
      keyDown: game.input.isDown("d")
    };
  });
  console.log("Chromium movement diagnostic:", JSON.stringify({ beforeMove, ...movementState }));
  expect(movementState.x).toBeGreaterThan(beforeMove);
  await page.keyboard.up("d");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(false);

  async function winRound(expectedStatus = /Round over/i) {
    await page.evaluate(() => {
      const [first, second] = window.GhoniemyFoundation.match.fighters;
      first.x = 450;
      second.x = 500;
      first.vx = 0;
      second.vx = 0;
      first.action = "idle";
      first.actionTime = 0;
      first.cooldown = 0;
      first.hitstun = 0;
      first.blocking = false;
      first.defeated = false;
      first.victorious = false;
      second.health = 1;
      second.defeated = false;
      second.hitstun = 0;
      second.blocking = false;
      second.victorious = false;
      window.GhoniemyFoundation.input.clear();
      window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
    });
    await page.keyboard.down("f");
    await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("f"))).toBe(true);
    // A lethal hit can end the round in the same simulation tick and reset
    // the attacker's action to idle before Playwright observes the Punch state.
    await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].health)).toBe(0);
    await page.keyboard.up("f");
    await expect(page.locator("#match-status")).toContainText(expectedStatus);
    await expect(page.locator("#continue-match")).toBeVisible();
  }

  await page.evaluate(() => {
    const wins = window.GhoniemyFoundation.match.roundWins;
    for (const id of Object.keys(wins)) wins[id] = 0;
  });
  await winRound();
  await expect(page.locator("#continue-match")).toHaveText("CONTINUE");
  await page.locator("#continue-match").click();
  await expect(page.locator("#round-label")).toHaveText("ROUND 2");
  await expect(page.locator("#match-status")).toHaveText(/Fight in progress/i);

  await winRound(/WINS THE MATCH/i);
  await expect(page.locator("#match-status")).toContainText("WINS THE MATCH");
  await expect(page.locator("#continue-match")).toHaveText("PLAY AGAIN");
  await page.locator("#continue-match").click();
  await expect(page.locator("#round-label")).toHaveText("ROUND 1");
  await expect(page.locator("#match-status")).toHaveText(/Fight in progress/i);
  await expect(page.locator("#p1-wins")).toHaveText("0");
  await expect(page.locator("#p2-wins")).toHaveText("0");

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("redesigned interface stays usable on mobile and desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("#start-match")).toBeVisible();
  await expect(page.locator(".fighter-card")).toHaveCount(6);
  const mobileLayout = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    rosterColumns: getComputedStyle(document.querySelector(".roster")).gridTemplateColumns,
    buttonWidth: document.querySelector("#start-match").getBoundingClientRect().width
  }));
  expect(mobileLayout.document).toBeLessThanOrEqual(mobileLayout.viewport + 1);
  expect(mobileLayout.buttonWidth).toBeGreaterThan(250);

  await page.locator("#open-gallery").click();
  await expect(page.locator("#character-gallery")).toBeVisible();
  await expect(page.locator(".gallery-character")).toHaveCount(6);
  await page.locator(".gallery-character").filter({ hasText: "NADEEN" }).click();
  await expect(page.locator("#gallery-character-name")).toHaveText("NADEEN");
  await page.locator("#gallery-back").click();
  await page.locator("#start-match").click();
  await expect(page.locator("#game-shell")).toBeVisible();
  await expect(page.locator(".touch-controls")).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  const desktopLayout = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    rosterColumns: getComputedStyle(document.querySelector(".roster")).gridTemplateColumns
  }));
  expect(desktopLayout.document).toBeLessThanOrEqual(desktopLayout.viewport + 1);
  const desktopColumnCount = desktopLayout.rosterColumns.split(" ").length;
  expect(desktopColumnCount).toBeGreaterThanOrEqual(2);
  expect(desktopColumnCount).toBeLessThanOrEqual(6);
});


test("CPU mode exposes all difficulty levels and advances the opponent AI", async ({ page }) => {
  await page.goto("/");
  await page.locator("#mode-select").selectOption("ai");
  await expect(page.locator("#difficulty-wrap")).toBeVisible();
  await expect(page.locator("#difficulty option")).toHaveCount(3);
  await expect(page.locator("#difficulty option").evaluateAll(options => options.map(option => option.value)))
    .resolves.toEqual(["easy", "normal", "hard"]);

  for (const difficulty of ["easy", "normal", "hard"]) {
    await page.locator("#difficulty").selectOption(difficulty);
    await page.locator("#start-match").click();
    await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
    const initial = await page.evaluate(() => ({
      x: window.GhoniemyFoundation.match.fighters[1].x,
      controlled: window.GhoniemyFoundation.controls.aiControlled
    }));
    expect(initial.controlled).toBe(true);
    await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x), {
      timeout: 2500
    }).toBeLessThan(initial.x);
    await page.locator("#back-setup").click();
  }

  await page.locator("#mode-select").selectOption("local");
  await expect(page.locator("#difficulty-wrap")).toBeHidden();
});


test("touch and keyboard ownership coexist, including two simultaneous touch pointers", async ({ page }) => {
  await page.goto("/");
  await page.locator("#start-match").click();
  await expect(page.locator("#game-shell")).toBeVisible();
  const punch = page.locator('#touch-controls [data-game-key="f"]');

  await page.keyboard.down("f");
  await punch.evaluate(button => button.dispatchEvent(new PointerEvent("pointerdown", {
    bubbles: true, cancelable: true, pointerId: 41, pointerType: "touch"
  })));
  await page.keyboard.up("f");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("f"))).toBe(true);

  await punch.evaluate(button => button.dispatchEvent(new PointerEvent("pointerdown", {
    bubbles: true, cancelable: true, pointerId: 42, pointerType: "touch"
  })));
  await punch.evaluate(button => button.dispatchEvent(new PointerEvent("pointerup", {
    bubbles: true, cancelable: true, pointerId: 41, pointerType: "touch"
  })));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("f"))).toBe(true);

  await punch.evaluate(button => button.dispatchEvent(new PointerEvent("pointerup", {
    bubbles: true, cancelable: true, pointerId: 42, pointerType: "touch"
  })));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("f"))).toBe(false);
});


test("CPU makes deterministic Block and Special Attacks decisions and releases Block", async ({ page }) => {
  await page.goto("/");
  await page.locator("#mode-select").selectOption("ai");
  await page.locator("#difficulty").selectOption("hard");
  await page.locator("#start-match").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match && window.GhoniemyFoundation?.ai));

  // Put the fighters in close range and force a seeded decision through the real game loop.
  await page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const [human, bot] = game.match.fighters;
    human.x = 500;
    bot.x = 560;
    human.action = "Punch";
    human.actionTime = 0.2;
    human.cooldown = 0;
    bot.action = "idle";
    bot.actionTime = 0;
    bot.cooldown = 0;
    game.ai.seed = 1;
    game.ai.timer = 0;
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].action)).toBe("Block");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(true);

  await page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const [human, bot] = game.match.fighters;
    human.x = 500;
    human.action = "idle";
    human.actionTime = 0;
    bot.x = 620;
    bot.action = "idle";
    bot.actionTime = 0;
    bot.cooldown = 0;
    bot.blocking = false;
    game.ai.seed = 4448;
    game.ai.timer = 0;
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].action)).toBe("Special Attacks");

  await page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const bot = game.match.fighters[1];
    bot.action = "Block";
    bot.actionTime = 0;
    bot.cooldown = 0;
    bot.blocking = true;
    game.ai.seed = 42000;
    game.ai.timer = 0;
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].action)).toBe("idle");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].blocking)).toBe(false);
});
