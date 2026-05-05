import { expect, test } from "@playwright/test";

test("renders the todo workspace", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "我的一天" })).toBeVisible();
  await expect(page.getByRole("button", { name: "新任务" })).toBeVisible();
  await expect(page.getByLabel("搜索任务")).toBeVisible();
});
