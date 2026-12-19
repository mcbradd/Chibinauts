import { expect, test } from "@playwright/test";

test("community links load an isolated first stop", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 390 });
  await page.goto("./?board=ember-arch");
  await expect(page.locator("#host")).toBeDisabled();
  await expect(page.locator("#join")).toBeDisabled();
  await page.locator("#solo").click();
  await expect(page.locator("#status")).toContainText("ember-arch");
  await page.screenshot({ path: test.info().outputPath("community.png") });
  await page.goto("./?board=unknown");
  await expect(page.locator("#host")).toBeEnabled();
});
