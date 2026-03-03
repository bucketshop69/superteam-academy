import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("academy.locale", "en");
    window.localStorage.removeItem("academy.progress.v1");
    window.localStorage.removeItem("academy.streak.v1");
  });
});

test("landing page renders and routes to catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("link", { name: "Explore Courses" }).first().click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(page.getByRole("heading", { name: "Course Catalog" })).toBeVisible();
});

test("catalog to course detail navigation works", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByRole("heading", { name: "Course Catalog" })).toBeVisible();

  await page.locator('a[href="/courses/anchor-builder"]').first().click();
  await expect(page).toHaveURL(/\/courses\/anchor-builder$/);
  await expect(page.getByRole("heading", { name: "Anchor Builder Path" })).toBeVisible();
});

test("lesson challenge smoke flow works without wallet", async ({ page }) => {
  await page.goto("/courses/solana-fundamentals/lessons/challenge-account-map");
  await expect(page.getByRole("heading", { name: "Challenge: Account Mapping" })).toBeVisible();

  const enrollButton = page.getByRole("button", { name: "Enroll to Continue" });
  await expect(enrollButton).toBeVisible();
  await enrollButton.click();
  await expect(enrollButton).toBeHidden();

  const code = `// Return the signer account id
export function signerAccount() {
  return "wallet_signer";
}
`;
  await page.locator("textarea").fill(code);
  await page.getByRole("button", { name: "Run Tests" }).click();
  await expect(page.getByText("All test cases passed. You can mark this lesson as complete.")).toBeVisible();

  await page.getByRole("button", { name: "Mark Complete" }).click();
  await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();
});
