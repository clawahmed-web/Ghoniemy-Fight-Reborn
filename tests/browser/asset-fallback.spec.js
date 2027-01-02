import { test, expect } from "@playwright/test";
import { deflateSync } from "node:zlib";

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  let crc = 0xffffffff;
  for (const byte of Buffer.concat([name, data])) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, name, data, checksum]);
}

function createTwoFramePng() {
  const width = 4, height = 2;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const first = [17, 231, 149, 255];
  const second = [231, 37, 169, 255];
  const row = Buffer.from([0, ...first, ...first, ...second, ...second]);
  const pixels = Buffer.concat([row, row]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(pixels)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}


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


test("a valid PNG sprite sheet loads and replaces Ghoniemy's procedural dummy in Chromium", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  const manifest = {
    schemaVersion: 2,
    characters: {
      ghoniemy: {
        animations: {
          idle: {
            src: "fixture/ghoniemy-two-frame.png",
            frameWidth: 2,
            frameHeight: 2,
            frameCount: 1,
            fps: 8,
            loop: true,
            columns: 1
          },
          walk: {
            src: "fixture/ghoniemy-two-frame.png",
            frameWidth: 2,
            frameHeight: 2,
            frameCount: 2,
            fps: 8,
            loop: true,
            columns: 2
          }
        }
      }
    }
  };
  const spritePng = createTwoFramePng();

  await page.route("**/src/systems/asset-manifest.json", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(manifest)
  }));
  await page.route("**/src/systems/fixture/ghoniemy-two-frame.png", route => route.fulfill({
    status: 200,
    contentType: "image/png",
    body: spritePng
  }));

  await page.goto("/");
  await page.waitForFunction(() => Array.isArray(window.GhoniemySpriteLoadReport?.loaded));
  const loaded = await page.evaluate(() => {
    const idle = window.GhoniemyFoundation.assets.getSpriteSheet("ghoniemy", "idle");
    const walk = window.GhoniemyFoundation.assets.getSpriteSheet("ghoniemy", "walk");
    return {
      report: window.GhoniemySpriteLoadReport,
      hasIdle: Boolean(idle),
      hasWalk: Boolean(walk),
      imageWidth: idle?.image.naturalWidth ?? null,
      imageHeight: idle?.image.naturalHeight ?? null,
      clipsShareImage: Boolean(idle && walk && idle.image === walk.image)
    };
  });
  expect(loaded.report.failed).toEqual([]);
  expect(loaded.report.loaded).toHaveLength(1);
  expect(loaded.report.loaded[0].clips.sort()).toEqual(["idle", "walk"]);
  expect(loaded.hasIdle).toBe(true);
  expect(loaded.hasWalk).toBe(true);
  expect(loaded.imageWidth).toBe(4);
  expect(loaded.imageHeight).toBe(2);
  expect(loaded.clipsShareImage).toBe(true);

  await page.locator("#menu-quick-fight").click();
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match?.status)).toBe("active");
  await expect.poll(() => page.evaluate(() => {
    const canvas = document.querySelector("#game");
    const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let spritePixels = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 17 && pixels[index + 1] === 231 && pixels[index + 2] === 149) spritePixels += 1;
    }
    return spritePixels;
  })).toBeGreaterThan(100);

  await page.locator("#game").focus();
  const initialX = await page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x);
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.GhoniemyFoundation.match.fighters[0].x)).toBeGreaterThan(initialX);
  await page.waitForFunction(() => {
    const canvas = document.querySelector("#game");
    const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let secondFramePixels = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 231 && pixels[index + 1] === 37 && pixels[index + 2] === 169) secondFramePixels += 1;
    }
    return secondFramePixels > 100;
  }, null, { timeout: 3000 });
  await page.keyboard.up("d");
  expect(pageErrors).toEqual([]);
});
