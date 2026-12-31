import { test, expect, type Page } from "@playwright/test";

async function addTodos(page: Page, items: string[]) {
  const input = page.getByPlaceholder("What needs to be done?");
  for (const item of items) {
    await input.fill(item);
    await input.press("Enter");
  }
}

test.describe("Visual regression", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { name: "todos" })).toBeVisible();
  });

  test("empty state matches baseline", async ({ page }) => {
    await expect(page).toHaveScreenshot("todomvc-empty.png");
  });

  test("active list matches baseline", async ({ page }) => {
    await addTodos(page, ["Write test plan", "Review pull request", "Run regression suite"]);
    await page.getByTestId("todo-item").nth(1).getByRole("checkbox").check();
    await expect(page.getByTestId("todo-count")).toContainText("2");
    await expect(page).toHaveScreenshot("todomvc-active-list.png");
  });

  test("completed filter matches baseline", async ({ page }) => {
    await addTodos(page, ["Write test plan", "Review pull request"]);
    await page.getByTestId("todo-item").first().getByRole("checkbox").check();
    await page.getByRole("link", { name: "Completed" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
    await expect(page).toHaveScreenshot("todomvc-completed-filter.png");
  });

  test("single todo row matches baseline", async ({ page }) => {
    await addTodos(page, ["Snapshot this row"]);
    const row = page.getByTestId("todo-item").first();
    await expect(row).toHaveScreenshot("todomvc-todo-row.png");
  });
});
