import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function addTodos(page: Page, items: string[]) {
  const input = page.getByPlaceholder("What needs to be done?");
  for (const item of items) {
    await input.fill(item);
    await input.press("Enter");
  }
}

// Known upstream issue: the TodoMVC demo theme uses low-contrast grey text (for example the
// "todos" heading and filter links). It is tracked as a known issue so the suite still fails
// on any NEW violation. Remove this entry once the demo theme is fixed.
const KNOWN_ISSUES = new Set(["color-contrast"]);

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).include(".todoapp").withTags(WCAG_TAGS).analyze();
  const summary = (v: (typeof results.violations)[number]) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.map((n) => n.target.join(" ")),
  });
  const known = results.violations.filter((v) => KNOWN_ISSUES.has(v.id)).map(summary);
  if (known.length) {
    test.info().annotations.push({ type: "known-a11y-issue", description: JSON.stringify(known) });
  }
  // Compact, triage-friendly output for any unexpected violation.
  return results.violations.filter((v) => !KNOWN_ISSUES.has(v.id)).map(summary);
}

test.describe("WCAG 2.1 A/AA accessibility audits", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("empty todo app has no unexpected accessibility violations", async ({ page }) => {
    expect(await audit(page)).toEqual([]);
  });

  test("populated todo list has no unexpected accessibility violations", async ({ page }) => {
    await addTodos(page, ["Write test plan", "Review pull request", "Run regression suite"]);
    await expect(page.getByTestId("todo-item")).toHaveCount(3);
    expect(await audit(page)).toEqual([]);
  });

  test("completed and filtered views have no accessibility violations", async ({ page }) => {
    await addTodos(page, ["Write test plan", "Review pull request"]);
    await page.getByTestId("todo-item").first().getByRole("checkbox").check();

    await page.getByRole("link", { name: "Completed" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
    expect(await audit(page), "Completed filter").toEqual([]);

    await page.getByRole("link", { name: "Active" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
    expect(await audit(page), "Active filter").toEqual([]);
  });
});

test.describe("Keyboard accessibility", () => {
  test("todos can be managed with the keyboard only", async ({ page }) => {
    await page.goto("./");
    const input = page.getByPlaceholder("What needs to be done?");
    // The demo banner link comes first in the tab order, so move focus with Tab until the input is reached.
    for (let i = 0; i < 5 && !(await input.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(input).toBeFocused();

    await page.keyboard.type("Keyboard only task");
    await page.keyboard.press("Enter");
    const todo = page.getByTestId("todo-item").filter({ hasText: "Keyboard only task" });
    await expect(todo).toHaveCount(1);

    const checkbox = todo.getByRole("checkbox");
    await checkbox.focus();
    await page.keyboard.press("Space");
    await expect(checkbox).toBeChecked();
    await expect(todo).toHaveClass(/completed/);
  });
});
