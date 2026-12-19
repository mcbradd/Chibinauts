import { expect, test } from "@playwright/test";

test("the courier can edit a bridge, cancel and cross on foot", async ({ page }, info) => {
  await page.goto("./");
  const field = page.getByRole("textbox", { name: "Create an object" });
  const status = page.getByRole("status");
  const canvas = page.locator("canvas");
  const undo = page.getByRole("button", { name: "Undo" });
  await expect(status).toContainText("Space");
  const box = await canvas.boundingBox();
  if (!box) throw Error("River is missing");
  const click = (x: number, y: number) =>
    canvas.click({ position: { x: (x * box.width) / 1000, y: (y * box.height) / 480 } });

  await field.fill("plank");
  await field.press("Enter");
  await click(503, 180);
  await expect(undo).toBeEnabled();
  await expect(async () => {
    await click(503, 312);
    await expect(field).toHaveValue("plank", { timeout: 200 });
  }).toPass({ timeout: 3000 });
  await expect(field).toBeFocused();
  await page.keyboard.type("floating log");
  await field.press("Enter");
  await expect(status).toContainText("log");
  await expect(field).toHaveValue("floating log");
  await expect(field).toBeFocused();
  await field.press("Escape");
  await expect(undo).toBeEnabled();
  await click(503, 312);
  await expect(field).toHaveValue("plank");
  await field.fill("heavy plank");
  await field.press("Enter");
  await expect(field).toHaveValue("");
  await click(503, 312);
  await expect(field).toHaveValue("heavy plank");
  await page.screenshot({ path: info.outputPath("edit-bridge.png") });
  await field.press("Escape");
  await page.keyboard.down("d");
  await expect(page.getByRole("button", { name: /Delivered!/ })).toBeVisible();
  await page.keyboard.up("d");
  await page.getByRole("button", { name: /Delivered!/ }).click();
  await expect(undo).toBeDisabled();
});

test("the original invitation still opens Classic", async ({ page }) => {
  await page.goto("./?game=classic");
  await expect(page.getByRole("button", { name: "Solo" })).toBeVisible();
});
