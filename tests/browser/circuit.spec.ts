import { expect, test } from "@playwright/test";

for (const mode of ["Solo", "Watch"]) {
  test(mode + " through six turns and home", async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const original = window.setInterval.bind(window);
      window.setInterval = ((fn: TimerHandler, ms: number, ...args: unknown[]) =>
        original(fn, ms === 100 ? 4 : ms, ...args)) as typeof window.setInterval;
    });
    await page.goto("./");
    if (info.project.name === "phone") {
      await expect(page.locator("#rotate")).toBeVisible();
      await page.setViewportSize({ width: 640, height: 360 });
    }
    await page.getByRole("button", { name: mode, exact: true }).click();
    await expect(page.locator("#course")).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "final", { timeout: 22000 });
    await expect(page.locator("#panel")).toBeVisible();
    await page.screenshot({ path: info.outputPath("final.png") });
    await page.locator("#home").click();
    await expect(page.getByRole("button", { name: "Host", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
