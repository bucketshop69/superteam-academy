import { expect, test } from "@playwright/test";
import { connectBurnerWallet } from "./utils";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("academy.locale", "en");
    window.localStorage.removeItem("academy.progress.v1");
    window.localStorage.removeItem("academy.streak.v1");
  });
});

test("enroll shows local preview fallback when wallet is disconnected", async ({ page }) => {
  await page.goto("/courses/solana-fundamentals");
  await page.getByRole("button", { name: "Enroll in Course" }).click();
  await expect(page.getByText("Wallet not connected. Enrolled in local preview mode.")).toBeVisible();
});

test("enroll shows on-chain confirmation when wallet is connected and mapping exists", async ({ page }) => {
  await page.goto("/courses/solana-fundamentals");
  await connectBurnerWallet(page);
  await page.getByRole("button", { name: "Enroll in Course" }).click();
  await expect(page.getByText('On-chain enrollment confirmed for "solana-mock-test".')).toBeVisible();
  await expect(page.getByRole("link", { name: "View enrollment transaction" })).toBeVisible();
});

test("enroll shows mapping missing message for unmapped course", async ({ page }) => {
  await page.goto("/courses/anchor-builder");
  await connectBurnerWallet(page);
  await page.getByRole("button", { name: "Enroll in Course" }).click();
  await expect(
    page.getByText("On-chain enrollment mapping is missing for this course. Set NEXT_PUBLIC_ONCHAIN_COURSE_MAP.")
  ).toBeVisible();
});
