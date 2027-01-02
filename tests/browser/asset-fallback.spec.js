import { test, expect } from "@playwright/test";

test("a missing approved sprite sheet is isolated and the procedural fighter fallback remains playable", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  const manifest = {
    schemaVersion: 2,
    characters: {
      ghoniemy: {
        animations: {
          idle: {
            src: "missing-sprite.png",
            frameWidth: 32,
            frameHeight: 48,
            frameCount: 1,
            fps: 8,
            loop: true,
            columns: 1
          }
        }
      }
    }
  };

  await page.route("**/src/systems/asset-manifest.json", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(manifest)
  }));
  await page.route("**/src/systems/missing-sprite.png", route => route.fulfill({
    status: 404,
    contentType: "image/png",
    body: "missing test sprite"
  }));

  await page.goto("/");
  await page.waitForFunction(() => Array.isArray(window.GhoniemySpriteLoadReport?.failed));
  const loadingState = await page.evaluate(() => ({
    loaded: window.GhoniemySpriteLoadReport.loaded,
    failed: window.GhoniemySpriteLoadReport.failed,
    skipped: window.GhoniemySpriteLoadReport.skipped,
    ghoniemyIdleSprite: window.GhoniemyFoundation.assets.getSpriteSheet("ghoniemy", "idle")
  }));

  expect(loadingState.loaded).toEqual([]);
  expect(loadingState.failed).toHaveLength(1);
  expect(loadingState.failed[0].id).toBe("ghoniemy");
  expect(loadingState.ghoniemyIdleSprite).toBeNull();

  await page.locator("#menu-quick-fight").click();
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match?.status)).toBe("active");
  await expect.poll(() => page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const canvas = document.querySelector("#game");
    const context = canvas.getContext("2d");
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let ghoniemyPrimaryPixels = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 63 && pixels[index + 1] === 125 && pixels[index + 2] === 101) {
        ghoniemyPrimaryPixels += 1;
      }
    }
    return game.loop.running && ghoniemyPrimaryPixels > 0;
  })).toBe(true);
  expect(pageErrors).toEqual([]);
});


test("an unavailable sprite manifest is reported without blocking the playable fallback", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.route("**/src/systems/asset-manifest.json", route => route.fulfill({
    status: 503,
    contentType: "text/plain",
    body: "temporary manifest outage"
  }));

  await page.goto("/");
  await page.waitForFunction(() => Array.isArray(window.GhoniemySpriteLoadReport?.failed));
  const report = await page.evaluate(() => window.GhoniemySpriteLoadReport);
  expect(report.loaded).toEqual([]);
  expect(report.skipped).toEqual([]);
  expect(report.failed).toHaveLength(1);
  expect(report.failed[0].id).toBe("manifest");
  expect(report.failed[0].reason).toContain("503");

  await page.locator("#menu-quick-fight").click();
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match?.status)).toBe("active");
  await expect.poll(() => page.evaluate(() => {
    const game = window.GhoniemyFoundation;
    const canvas = document.querySelector("#game");
    const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let renderedFallbackPixels = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 63 && pixels[index + 1] === 125 && pixels[index + 2] === 101) {
        renderedFallbackPixels += 1;
      }
    }
    return game.loop.running && renderedFallbackPixels > 0;
  })).toBe(true);
  expect(pageErrors).toEqual([]);
});
