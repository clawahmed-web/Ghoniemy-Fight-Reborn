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
  await expect(page.locator("#main-menu")).toBeVisible();
  await page.locator("#menu-character-select").click();
  await expect(page.locator("#setup")).toBeVisible();
  await expect(page.locator("#fighter-preview")).toBeVisible();
  await page.locator("#select-p1").selectOption("volt");
  await page.locator("#select-p2").selectOption("ember");
  await expect(page.locator("#preview-p1-name")).toHaveText("VOLT");
  await expect(page.locator("#preview-p2-name")).toHaveText("EMBER");

  await page.locator("#start-match").click();
  await expect(page.locator("#setup")).toBeHidden();
  await expect(page.locator("#game-shell")).toBeVisible();
  await expect(page.locator("#round-label")).toHaveText("ROUND 1");
  await expect(page.locator("#p1-name")).toHaveText("VOLT");
  await expect(page.locator("#p2-name")).toHaveText("EMBER");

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

test("starts CPU matches and verifies movement for Easy, Normal and Hard", async ({ page }) => {
  for (const difficulty of ["easy", "normal", "hard"]) {
    await page.goto("/");
    await page.locator("#menu-character-select").click();
    await expect(page.locator("#difficulty-wrap")).toBeHidden();
    await page.locator("#mode-select").selectOption("ai");
    await expect(page.locator("#difficulty-wrap")).toBeVisible();
    await page.locator("#difficulty").selectOption(difficulty);
    await expect(page.locator("#difficulty")).toHaveValue(difficulty);
    await page.locator("#start-match").click();

    await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
    await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.controls.aiControlled)).toBe(true);
    const initialCpuX = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x);
    await expect.poll(
      () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x),
      { timeout: 2500 }
    ).toBeLessThan(initialCpuX);
  }
});


test("mobile viewport exposes and operates touch controls", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await expect(page.locator("#game-shell")).toBeVisible();

  const controls = page.locator("#touch-controls");
  await expect(controls).toBeVisible();
  const moveRight = controls.locator('[data-game-key="d"]');
  await expect(moveRight).toBeVisible();

  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  const before = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x);
  await moveRight.dispatchEvent("pointerdown", {
    pointerId: 41,
    pointerType: "touch",
    isPrimary: true,
    bubbles: true
  });
  await expect(moveRight).toHaveAttribute("aria-pressed", "true");
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x),
    { timeout: 1500 }
  ).toBeGreaterThan(before);
  await moveRight.dispatchEvent("pointerup", {
    pointerId: 41,
    pointerType: "touch",
    isPrimary: true,
    bubbles: true
  });
  await expect(moveRight).toHaveAttribute("aria-pressed", "false");

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("local two-player mode keeps both keyboard control sets independent", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await page.locator("#menu-character-select").click();
  await expect(page.locator("#setup")).toBeVisible();
  await expect(page.locator("#mode-select")).toHaveValue("local");
  await page.locator("#start-match").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.controls.aiControlled)).toBe(false);

  const initial = await page.evaluate(() => ({
    p1: window.GhoniemyFoundation.match.fighters[0].x,
    p2: window.GhoniemyFoundation.match.fighters[1].x
  }));

  await page.locator("#game").focus();
  await page.keyboard.down("d");
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x)
  ).toBeGreaterThan(initial.p1);
  await page.keyboard.up("d");

  await page.keyboard.down("ArrowLeft");
  await expect.poll(
    () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].x)
  ).toBeLessThan(initial.p2);
  await page.keyboard.up("ArrowLeft");

  await expect.poll(() => page.evaluate(() => ({
    p1Down: window.GhoniemyFoundation.input.isDown("d"),
    p2Down: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1Down: false, p2Down: false });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("mobile touch controls operate jump, crouch, block and all attack actions", async ({ page }) => {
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

  async function touch(key, phase) {
    const button = page.locator(`#touch-controls [data-game-key="${key}"]`);
    await expect(button).toBeVisible();
    await button.dispatchEvent(phase, {
      pointerId: 71,
      pointerType: "touch",
      isPrimary: true,
      bubbles: true,
      cancelable: true
    });
    return button;
  }

  await touch("w", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].pose)).toBe("jump");
  await touch("w", "pointerup");
  await touch("x", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].pose)).toBe("crouch");
  await touch("x", "pointerup");
  await touch("s", "pointerdown");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].blocking)).toBe(true);
  await touch("s", "pointerup");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].blocking)).toBe(false);

  for (const [key, move] of [["f", "Punch"], ["g", "Kick"], ["h", "Special Attacks"]]) {
    if (key !== "f") {
      await page.goto("/");
      await page.locator("#menu-quick-fight").click();
      await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
    }
    await page.evaluate(() => {
      const [first, second] = window.GhoniemyFoundation.match.fighters;
      first.x = 360;
      second.x = 400;
      first.y = 0;
      second.y = 0;
      first.vx = 0;
      second.vx = 0;
      first.hitstun = 0;
      first.action = "idle";
      first.cooldown = 0;
      second.health = second.maxHealth;
      second.defeated = false;
      second.hitstun = 0;
      second.vx = 0;
      second.action = "idle";
      window.GhoniemyFoundation.input.clear();
      window.GhoniemyFoundation.controls.previous.forEach(keys => keys.clear());
    });
    const beforeHealth = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].health);
    await touch(key, "pointerdown");
    await expect.poll(
      () => page.evaluate(() => window.GhoniemyFoundation.match.fighters[1].health),
      { timeout: 1800 }
    ).toBeLessThan(beforeHealth);
    await touch(key, "pointerup");
    await expect.poll(
      () => page.evaluate(pressedKey => window.GhoniemyFoundation.input.isDown(pressedKey), key)
    ).toBe(false);
    console.log(`Touch ${move} resolved a live hit`);
  }

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});


test("main menu navigation returns from Quick Fight to fighter selection", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#main-menu")).toBeVisible();
  await expect(page.locator("#setup")).toBeHidden();
  await expect(page.locator("#game-shell")).toBeHidden();

  await page.locator("#menu-quick-fight").click();
  await expect(page.locator("#main-menu")).toBeHidden();
  await expect(page.locator("#setup")).toBeHidden();
  await expect(page.locator("#game-shell")).toBeVisible();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  await page.locator("#back-setup").click();
  await expect(page.locator("#game-shell")).toBeHidden();
  await expect(page.locator("#setup")).toBeVisible();
  await expect(page.locator("#main-menu")).toBeHidden();
  await expect(page.locator("#start-match")).toBeVisible();
});


test("official character select presents all ten canonical fighters without enabling unintegrated entries", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-character-select").click();
  await expect(page.locator("#roster-heading")).toHaveText("CHOOSE YOUR LEGEND");
  const cards = page.locator(".roster > .fighter-card");
  await expect(cards).toHaveCount(10);
  await expect(cards.nth(0)).toContainText("GHONIEMY");
  await expect(cards.nth(0)).toContainText("SELECTABLE");
  await expect(cards.nth(1)).toContainText("MAHMOUD");
  await expect(cards.nth(2)).toContainText("ALI");
  await expect(cards.nth(2)).toContainText("ASSETS READY");
  await expect(cards.nth(2)).toContainText("Gameplay connection pending");
  await expect(cards.nth(3)).toContainText("YAHYA");
  await expect(cards.nth(4)).toContainText("MENNA");
  await expect(cards.nth(5)).toContainText("NADINE");
  await expect(cards.nth(6)).toContainText("YASMIN");
  await expect(cards.nth(7)).toContainText("EVIL YASMIN");
  await expect(cards.nth(8)).toContainText("DEAD MAHMOUD");
  await expect(cards.nth(9)).toContainText("GRANDMA YASMIN");
  await expect(cards.nth(9)).toContainText("Gameplay definition pending");
  await expect(page.locator(".temporary-note")).toContainText("EMBER, VOLT and ONYX");
  await expect(page.locator("#select-p1 option")).toHaveCount(4);
});


test("pre-match versus screen identifies both selected fighters and clears after intro", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-character-select").click();
  await page.locator("#select-p1").selectOption("volt");
  await page.locator("#select-p2").selectOption("ghoniemy");
  await page.locator("#start-match").click();

  const versus = page.locator("#versus-screen");
  await expect(versus).toBeVisible();
  await expect(page.locator("#versus-p1-name")).toHaveText("VOLT");
  await expect(page.locator("#versus-p2-name")).toHaveText("GHONIEMY");
  await expect(page.locator("#versus-p1-role")).toHaveText("Quick movement");
  await expect(page.locator("#versus-p2-role")).toHaveText("Armored pistol fighter");
  await expect(versus).toContainText("FIGHT!");
  await expect(versus).toBeHidden({ timeout: 3000 });
  await expect(page.locator("#game-shell")).toBeVisible();
  await expect(page.locator("#round-label")).toHaveText("ROUND 1");
});


test("in-game HUD shows live numeric vitality alongside accessible health bars", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect(page.locator("#p1-health-value")).toHaveText(/\d+ \/ \d+/);
  await expect(page.locator("#p2-health-value")).toHaveText(/\d+ \/ \d+/);
  const values = await page.evaluate(() => ({
    p1: document.querySelector("#p1-health-value").textContent,
    p2: document.querySelector("#p2-health-value").textContent,
    max1: window.GhoniemyFoundation.match.fighters[0].maxHealth,
    max2: window.GhoniemyFoundation.match.fighters[1].maxHealth
  }));
  expect(values.p1).toBe(`${values.max1} / ${values.max1}`);
  expect(values.p2).toBe(`${values.max2} / ${values.max2}`);
});


test("mobile touch-control groups fit the viewport with clear, usable hit targets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  const controls = page.locator("#touch-controls");
  await expect(controls).toBeVisible();
  await expect(controls.locator(".touch-movement")).toBeVisible();
  await expect(controls.locator(".touch-actions")).toBeVisible();
  const layout = await controls.evaluate(root => {
    const rect = element => {
      const r = element.getBoundingClientRect();
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};
    };
    return {
      root:rect(root),
      movement:rect(root.querySelector(".touch-movement")),
      combat:rect(root.querySelector(".touch-actions")),
      buttons:[...root.querySelectorAll("button")].map(button=>({key:button.dataset.gameKey,...rect(button)})),
      viewport:{width:innerWidth,height:innerHeight}
    };
  });
  expect(layout.movement.right).toBeLessThanOrEqual(layout.combat.left);
  for (const button of layout.buttons) {
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.left).toBeGreaterThanOrEqual(0);
    expect(button.right).toBeLessThanOrEqual(layout.viewport.width);
  }
});


test("round and match results present the winner, score and correct continuation state", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-character-select").click();
  await page.locator("#select-p1").selectOption("volt");
  await page.locator("#select-p2").selectOption("ember");
  await page.locator("#start-match").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  const results=page.locator("#results-screen");
  await expect(results).toBeHidden();

  async function finishRound(){
    await page.evaluate(() => {
      const [winner,loser]=window.GhoniemyFoundation.match.fighters;
      winner.x=450;loser.x=500;winner.vx=0;loser.vx=0;
      winner.action="idle";winner.actionTime=0;winner.cooldown=0;winner.hitstun=0;
      winner.blocking=false;winner.defeated=false;winner.victorious=false;
      loser.health=1;loser.defeated=false;loser.hitstun=0;loser.blocking=false;loser.victorious=false;
      window.GhoniemyFoundation.input.clear();
      window.GhoniemyFoundation.controls.previous.forEach(keys=>keys.clear());
    });
    await page.keyboard.down("f");
    await expect.poll(()=>page.evaluate(()=>window.GhoniemyFoundation.match.status)).not.toBe("active");
    await page.keyboard.up("f");
  }

  await finishRound();
  await expect(results).toBeVisible();
  await expect(page.locator("#results-kicker")).toHaveText("ROUND RESULT");
  await expect(page.locator("#results-title")).toHaveText("ROUND 1 COMPLETE");
  await expect(page.locator("#results-winner")).toHaveText("VOLT TAKES THE ROUND");
  await expect(page.locator("#results-score")).toHaveText("1 — 0");
  await expect(page.locator("#results-next-step")).toHaveText("Continue to Round 2");
  await page.locator("#continue-match").click();
  await expect(results).toBeHidden();

  await finishRound();
  await expect(results).toBeVisible();
  await expect(page.locator("#results-kicker")).toHaveText("MATCH RESULT");
  await expect(page.locator("#results-title")).toHaveText("MATCH VICTORY");
  await expect(page.locator("#results-winner")).toHaveText("VOLT WINS THE MATCH");
  await expect(page.locator("#results-score")).toHaveText("2 — 0");
  await expect(page.locator("#results-next-step")).toContainText("match is complete");
  await expect(page.locator("#continue-match")).toHaveText("PLAY AGAIN");
  await page.locator("#continue-match").click();
  await expect(results).toBeHidden();
  await expect(page.locator("#p1-wins")).toHaveText("0");
  await expect(page.locator("#p2-wins")).toHaveText("0");
});


test("settings persist presentation preferences and reset to defaults", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-settings").click();
  const settings=page.locator("#settings-screen");
  await expect(settings).toBeVisible();
  await expect(page.locator("#main-menu")).toBeHidden();
  const reduced=page.locator("#setting-reduced-motion");
  const contrast=page.locator("#setting-high-contrast");
  await reduced.check();
  await expect(page.locator("html")).toHaveClass(/reduced-motion/);
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("gfr.settings.reducedMotion"))).toBe("true");
  await contrast.check();
  await expect(page.locator("html")).toHaveClass(/high-contrast/);
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("gfr.settings.highContrast"))).toBe("true");
  await page.reload();
  await page.locator("#menu-settings").click();
  await expect(reduced).toBeChecked();
  await expect(contrast).toBeChecked();
  await page.locator("#settings-reset").click();
  await expect(reduced).not.toBeChecked();
  await expect(contrast).not.toBeChecked();
  await expect(page.locator("html")).not.toHaveClass(/reduced-motion/);
  await expect(page.locator("html")).not.toHaveClass(/high-contrast/);
  await page.locator("#settings-back").click();
  await expect(page.locator("#main-menu")).toBeVisible();
  await expect(settings).toBeHidden();
});


test("screen navigation applies enter transitions and respects reduced motion", async ({ page }) => {
  await page.goto("/");
  const menu=page.locator("#main-menu");
  const setup=page.locator("#setup");
  await expect(menu).toBeVisible();
  await page.locator("#menu-character-select").click();
  await expect(setup).toBeVisible();
  await expect(menu).toBeHidden();
  await expect(setup).toHaveClass(/screen-enter/);
  await expect.poll(()=>setup.evaluate(node=>getComputedStyle(node).animationName)).toBe("screen-enter");

  await page.reload();
  await page.locator("#menu-settings").click();
  await page.locator("#setting-reduced-motion").check();
  await page.locator("#settings-back").click();
  await expect(menu).toBeVisible();
  await expect.poll(()=>menu.evaluate(node=>getComputedStyle(node).animationName)).toBe("none");
  await page.locator("#menu-character-select").click();
  await expect(setup).toBeVisible();
  await expect.poll(()=>setup.evaluate(node=>getComputedStyle(node).animationName)).toBe("none");
});


test("fighter preview clearly labels prototype stats and roster readiness", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-character-select").click();
  await expect(page.locator(".preview-caption")).toContainText("LIVE TEST PROFILE");
  await expect(page.locator(".preview-caption")).toContainText("currently selectable prototype fighters only");
  await page.locator("#select-p1").selectOption("ghoniemy");
  await page.locator("#select-p2").selectOption("volt");
  await expect(page.locator("#preview-p1-name")).toHaveText("GHONIEMY");
  await expect(page.locator("#preview-p1-health-value")).toHaveText("120");
  await expect(page.locator("#preview-p1-attacks")).toContainText("Punch 11");
  await expect(page.locator("#preview-p1-attacks")).toContainText("Kick 16");
  await expect(page.locator("#preview-p2-name")).toHaveText("VOLT");
  await expect(page.locator("#preview-p2-health-value")).toHaveText("92");
  await expect(page.locator(".roster > .fighter-card")).toHaveCount(10);
  await expect(page.locator(".fighter-card.is-available .card-status")).toHaveText("SELECTABLE");
  await expect(page.locator(".fighter-card.ali-roster-card .card-status")).toHaveText("ASSETS READY");
  await expect(page.locator(".fighter-card .card-status.pending")).toHaveCount(8);
});


test("arena presentation identifies temporary stage art without changing the live canvas", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  const arena=page.locator(".arena");
  await expect(arena).toBeVisible();
  await expect(arena.locator("canvas#game")).toBeVisible();
  await expect(arena.locator(".stage-tag")).toHaveText("ARENA PREVIEW");
  await expect(arena.locator(".stage-status")).toHaveText("TEMPORARY TEST BACKGROUND");
  await expect(arena.locator(".stage-overlay-bottom")).toContainText("STAGE ART PENDING APPROVAL");
  await expect(arena.locator(".stage-overlay-bottom")).toContainText("PARALLAX RENDERER ACTIVE");
  const geometry=await arena.evaluate(node=>{
    const r=node.getBoundingClientRect();
    const overlays=[...node.querySelectorAll(".stage-overlay-top,.stage-overlay-bottom,.arena-footnote")].map(el=>{
      const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom};
    });
    return {left:r.left,right:r.right,width:r.width,overlays};
  });
  expect(geometry.width).toBeGreaterThan(300);
  for(const overlay of geometry.overlays){
    expect(overlay.left).toBeGreaterThanOrEqual(geometry.left);
    expect(overlay.right).toBeLessThanOrEqual(geometry.right);
  }
});


test("live combo HUD displays tracker state and expires outside the combo window", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  const combo = page.locator("#p1-combo");
  await expect(combo).toBeHidden();
  await page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    game.comboTracker.entries.set("player-1", {
      attackerId: "player-1",
      defenderId: "player-2",
      count: 2,
      damage: 23,
      lastHitAt: game.elapsed
    });
  });
  await expect(combo).toBeVisible({ timeout: 1000 });
  await expect(combo).toHaveText("2 HIT COMBO · 23 DAMAGE");
  await expect(combo).toBeHidden({ timeout: 2200 });
});


test("shared interface tokens and keyboard focus styles are available", async ({ page }) => {
  await page.goto("/");
  const tokens = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return {
      panel: style.getPropertyValue("--ui-panel").trim(),
      border: style.getPropertyValue("--ui-border").trim(),
      focus: style.getPropertyValue("--ui-focus").trim()
    };
  });
  expect(tokens.panel).toBe("#111b2b");
  expect(tokens.border).toBe("rgba(255,255,255,.14)");
  expect(tokens.focus).toBe("#f4d58c");

  const quickFight = page.locator("#menu-quick-fight");
  await quickFight.focus();
  await expect(quickFight).toBeFocused();
  const focusStyle = await quickFight.evaluate(node => ({
    width: getComputedStyle(node).outlineWidth,
    style: getComputedStyle(node).outlineStyle,
    color: getComputedStyle(node).outlineColor
  }));
  expect(focusStyle.width).toBe("2px");
  expect(focusStyle.style).toBe("solid");
  expect(focusStyle.color).toBe("rgb(244, 213, 140)");
});


test("responsive layouts stay inside narrow mobile, tablet and desktop viewports", async ({ page }) => {
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const menuGeometry = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      shell: document.querySelector(".shell").getBoundingClientRect().width,
      menu: document.querySelector("#main-menu").getBoundingClientRect()
    }));
    expect(menuGeometry.scroll, `menu horizontal overflow at ${width}px`).toBeLessThanOrEqual(menuGeometry.viewport);
    expect(menuGeometry.shell).toBeLessThanOrEqual(menuGeometry.viewport);

    await page.locator("#menu-character-select").click();
    const setupGeometry = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      preview: document.querySelector("#fighter-preview").getBoundingClientRect(),
      start: document.querySelector("#start-match").getBoundingClientRect(),
      cards: [...document.querySelectorAll(".fighter-card")].map(node => node.getBoundingClientRect())
    }));
    expect(setupGeometry.scroll, `setup horizontal overflow at ${width}px`).toBeLessThanOrEqual(setupGeometry.viewport);
    expect(setupGeometry.preview.width).toBeGreaterThan(0);
    expect(setupGeometry.start.width).toBeGreaterThan(0);
    expect(setupGeometry.cards).toHaveLength(10);
    for (const card of setupGeometry.cards) {
      expect(card.left, `roster card left edge at ${width}px`).toBeGreaterThanOrEqual(-1);
      expect(card.right, `roster card right edge at ${width}px`).toBeLessThanOrEqual(width + 1);
    }

    if (width <= 430) {
      await expect(page.locator("#start-match")).toBeVisible();
      await expect(page.locator(".roster")).toBeVisible();
    }
  }
});

test("mobile match HUD, versus panel and touch controls remain within 320px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await expect(page.locator("#game-shell")).toBeVisible();
  await expect(page.locator(".touch-controls")).toBeVisible();
  const measurements = await page.evaluate(() => {
    const selectors = [".match-hud", ".versus-screen", ".arena", ".touch-controls", ".touch-player-two", ".controls", "#back-setup"];
    return {
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      elements: selectors.map(selector => {
        const node = document.querySelector(selector);
        const rect = node.getBoundingClientRect();
        return { selector, left: rect.left, right: rect.right, width: rect.width };
      })
    };
  });
  expect(measurements.scroll).toBeLessThanOrEqual(measurements.viewport);
  for (const element of measurements.elements) {
    expect(element.width, element.selector).toBeGreaterThan(0);
    expect(element.left, element.selector).toBeGreaterThanOrEqual(-1);
    expect(element.right, element.selector).toBeLessThanOrEqual(measurements.viewport + 1);
  }
  await expect(page.getByRole("button", { name: "Punch", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Move left", exact: true })).toBeVisible();
});


test("high-DPI canvas stays capped and pointer mapping survives live viewport resizing", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.devicePixelRatio)).toBe(3);

  for (const size of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 320, height: 740 },
    { width: 1366, height: 768 }
  ]) {
    await page.setViewportSize(size);
    let state;
    try {
      await expect.poll(async () => {
        state = await page.evaluate(() => {
          const canvas = document.querySelector("#game");
          const rect = canvas.getBoundingClientRect();
          const game = window.GhoniemyFoundation;
          return {
            matchesViewport: canvas.width === game.viewport.pixelWidth
              && canvas.height === game.viewport.pixelHeight
              && game.viewport.pixelWidth === canvas.clientWidth * game.viewport.maxDpr
              && game.viewport.pixelHeight === canvas.clientHeight * game.viewport.maxDpr,
            dpr: window.devicePixelRatio,
            maxDpr: game.viewport.maxDpr,
            width: canvas.width,
            height: canvas.height,
            viewportWidth: game.viewport.pixelWidth,
            viewportHeight: game.viewport.pixelHeight,
            expectedWidth: canvas.clientWidth * game.viewport.maxDpr,
            expectedHeight: canvas.clientHeight * game.viewport.maxDpr,
            cssWidth: canvas.clientWidth,
            cssHeight: canvas.clientHeight,
            logicalCenter: game.viewport.toLogical(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
              rect
            ),
            scale: game.viewport.scale,
            running: game.loop.running
          };
        });
        return state.matchesViewport;
      }, { timeout: 5000 }).toBe(true);
    } catch (error) {
      throw new Error(`${error.message}\\nLast canvas state: ${JSON.stringify(state)}`);
    }
    expect(state.width).toBeLessThanOrEqual(Math.ceil(state.cssWidth * 2));
    expect(state.height).toBeLessThanOrEqual(Math.ceil(state.cssHeight * 2));
    expect(state.logicalCenter.x).toBeCloseTo(480, 4);
    expect(state.logicalCenter.y).toBeCloseTo(270, 4);
    expect(state.scale).toBeGreaterThan(0);
    expect(state.running).toBe(true);
  }
  expect(pageErrors).toEqual([]);
  await context.close();
});

test("pagehide stops the fixed-step loop and prevents further simulation updates", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.updateCount)).toBeGreaterThan(0);

  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(false);
  const stoppedAt = await page.evaluate(() => window.GhoniemyFoundation.updateCount);
  await page.waitForTimeout(150);
  const afterDelay = await page.evaluate(() => window.GhoniemyFoundation.updateCount);
  expect(afterDelay).toBe(stoppedAt);
});


test("major game screens, buttons, fields and health meters expose accessible names", async ({ page }) => {
  await page.goto("/");
  const audit = await page.evaluate(() => {
    const namedSections = ["main-menu", "settings-screen", "setup", "game-shell", "versus-screen", "results-screen"];
    const unnamedSections = namedSections.filter(id => {
      const node = document.getElementById(id);
      if (!node) return true;
      const labelledBy = node.getAttribute("aria-labelledby");
      return !node.getAttribute("aria-label") &&
        !(labelledBy && document.getElementById(labelledBy)?.textContent.trim());
    });
    const unnamedButtons = [...document.querySelectorAll("button")]
      .filter(node => !node.getAttribute("aria-label") && !node.innerText.trim())
      .map(node => node.id || node.outerHTML.slice(0, 90));
    const unlabeledFields = [...document.querySelectorAll("input, select, textarea")]
      .filter(node => !node.getAttribute("aria-label") && !node.getAttribute("aria-labelledby") && !node.labels?.length)
      .map(node => node.id || node.outerHTML.slice(0, 90));
    const invalidMeters = [...document.querySelectorAll('[role="progressbar"]')]
      .filter(node => !node.getAttribute("aria-label") ||
        !node.hasAttribute("aria-valuemin") ||
        !node.hasAttribute("aria-valuemax") ||
        !node.hasAttribute("aria-valuenow"))
      .map(node => node.outerHTML.slice(0, 120));
    return { unnamedSections, unnamedButtons, unlabeledFields, invalidMeters };
  });

  expect(audit.unnamedSections).toEqual([]);
  expect(audit.unnamedButtons).toEqual([]);
  expect(audit.unlabeledFields).toEqual([]);
  expect(audit.invalidMeters).toEqual([]);
  await expect(page.locator("#setup")).toHaveAttribute("aria-labelledby", "setup-title");
  await expect(page.locator("#game-shell")).toHaveAttribute("aria-label", "Live match");
});

test("main-menu keyboard navigation follows the visible action order", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-quick-fight")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-character-select")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-settings")).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("#menu-character-select")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#setup")).toBeVisible();
  await expect(page.locator("#select-p1")).toBeVisible();
});


test("hidden tabs pause simulation, clear held input and resume without catch-up", async ({ page }) => {
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.updateCount)).toBeGreaterThan(20);

  await page.locator("#game").focus();
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(true);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(false);

  const pausedAt = await page.evaluate(() => window.GhoniemyFoundation.updateCount);
  await page.waitForTimeout(160);
  expect(await page.evaluate(() => window.GhoniemyFoundation.updateCount)).toBe(pausedAt);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.loop.running)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.updateCount)).toBeGreaterThan(pausedAt);

  const resumedAt = await page.evaluate(() => window.GhoniemyFoundation.updateCount);
  await page.waitForTimeout(100);
  const afterResume = await page.evaluate(() => window.GhoniemyFoundation.updateCount);
  expect(afterResume - resumedAt).toBeLessThan(10);
  await page.keyboard.up("d");
});


test("touch controls retain shared key ownership until every pointer releases", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-quick-fight").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));

  const moveRight = page.locator('#touch-controls [data-game-key="d"]');
  const pointer = (type, pointerId) => moveRight.dispatchEvent(type, {
    pointerId,
    pointerType: "touch",
    isPrimary: pointerId === 41,
    bubbles: true,
    cancelable: true
  });

  await pointer("pointerdown", 41);
  await pointer("pointerdown", 42);
  await expect(moveRight).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(true);

  // Releasing one finger must not cancel the same control still held by another.
  await pointer("pointerup", 41);
  await expect(moveRight).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(true);

  // Cancellation of the final owner releases the control.
  await pointer("pointercancel", 42);
  await expect(moveRight).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(false);

  await pointer("pointerdown", 43);
  await pointer("lostpointercapture", 43);
  await expect(moveRight).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("d"))).toBe(false);
});


test("local two-player touch controls are isolated and hidden in CPU mode", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#menu-character-select").click();
  const mode = page.locator("#mode-select");
  const playerTwo = page.locator("#touch-player-two");
  await mode.selectOption("ai");
  await expect(playerTwo).toBeHidden();
  await mode.selectOption("local");

  await page.locator("#start-match").click();
  await page.waitForFunction(() => Boolean(window.GhoniemyFoundation?.match));
  await expect(playerTwo).toBeVisible();
  const p1Right = page.locator('#touch-controls [data-game-key="d"]');
  const p2Left = page.locator('#touch-player-two [data-game-key="arrowleft"]');
  const p2Punch = page.locator('#touch-player-two [data-game-key="j"]');

  await p1Right.dispatchEvent("pointerdown", { pointerId: 71, pointerType: "touch", bubbles: true, cancelable: true });
  await p2Left.dispatchEvent("pointerdown", { pointerId: 72, pointerType: "touch", bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: true, p2: true });

  await p2Left.dispatchEvent("pointerup", { pointerId: 72, pointerType: "touch", bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => ({
    p1: window.GhoniemyFoundation.input.isDown("d"),
    p2: window.GhoniemyFoundation.input.isDown("arrowleft")
  }))).toEqual({ p1: true, p2: false });
  await expect(p1Right).toHaveAttribute("aria-pressed", "true");

  await p2Punch.dispatchEvent("pointerdown", { pointerId: 73, pointerType: "touch", bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.input.isDown("j"))).toBe(true);
  await p2Punch.dispatchEvent("pointercancel", { pointerId: 73, pointerType: "touch", bubbles: true, cancelable: true });
  await p1Right.dispatchEvent("pointercancel", { pointerId: 71, pointerType: "touch", bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => ["d", "arrowleft", "j"].some(key => window.GhoniemyFoundation.input.isDown(key)))).toBe(false);
});
