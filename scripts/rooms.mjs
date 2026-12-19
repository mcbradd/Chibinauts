import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const url = process.env.LIVE_URL || "http://127.0.0.1:4173/GTFM_Party/";
async function open() {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true });
  page.on("pageerror", (e) => console.error(e));
  await page.addInitScript(() => {
    const interval = window.setInterval.bind(window);
    window.setInterval = (fn, ms, ...args) => interval(fn, ms === 100 ? 12 : ms, ...args);
  });
  await page.goto(url);
  return page;
}
try {
  const pages = await Promise.all(Array.from({ length: 7 }, open));
  const [host, ...guests] = pages;
  await host.locator("#host").click();
  await host.locator("#code").waitFor({ timeout: 22000 });
  const code = await host.locator("#code").innerText();
  assert.match(code, /^[A-Z]{4}$/);
  console.log(await host.locator("#version").innerText(), "registered");
  async function join(p) {
    await p.locator("#join").click();
    await p.locator("#letters").fill(code);
    await p.locator("#connect").click();
  }
  await Promise.all(guests.slice(0, 5).map(join));
  await host.locator('[data-count="6"]').waitFor({ timeout: 25000 });
  console.log("Six seats connected");
  await host.locator("#start").click();
  await host.waitForSelector('body[data-phase="build"]');
  const b = await host.locator("#course").boundingBox();
  for (const col of [0, 6])
    await host.touchscreen.tap(b.x + (b.width * (col + 0.5)) / 13, b.y + b.height / 14);
  await host.getByRole("button", { name: "Go", exact: true }).click();
  await Promise.all(
    pages.slice(0, 6).map(async (p) => {
      await p.waitForSelector('body[data-phase="race"]');
      await p.keyboard.down("ArrowRight");
      await p.waitForFunction(
        () => document.querySelector("#scores .local")?.textContent.includes("✓"),
        undefined,
        { timeout: 4500 },
      );
      await p.keyboard.up("ArrowRight");
    }),
  );
  console.log("All six players reached the first exit");
  await join(guests[5]);
  await guests[5].locator("#problem").waitFor({ timeout: 22000 });
  console.log("late", await guests[5].locator("#problem").innerText());
  await Promise.all(
    pages.slice(0, 6).map((p) => p.locator('body[data-phase="final"]').waitFor({ timeout: 90000 })),
  );
  const totals = await Promise.all(
    pages.slice(0, 6).map((p) => p.locator("#scores").getAttribute("data-totals")),
  );
  assert.ok(totals[0]);
  assert.equal(new Set(totals).size, 1);
  console.log("Final scores agree", totals[0]);
  await host.close();
  await guests[0].locator("#problem").waitFor({ timeout: 20000 });
  console.log("Host loss visible");
} finally {
  await browser.close();
}
