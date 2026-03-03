import { expect, test } from "@playwright/test";
import { connectBurnerWallet } from "./utils";

const knownCredentialAsset = "HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX";
const unknownCredentialAsset = "11111111111111111111111111111111";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("academy.locale", "en");
    window.localStorage.removeItem("academy.progress.v1");
    window.localStorage.removeItem("academy.streak.v1");
  });
});

test("leaderboard renders indexed entries", async ({ page }) => {
  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { name: "Leaderboard" })).toBeVisible();
  await expect(page.getByText("Indexed from Token-2022 XP balances on the configured Solana cluster.")).toBeVisible();
  await expect(page.getByText("3200 XP")).toBeVisible();
  await expect(page.getByText("2800 XP")).toBeVisible();
});

test("profile renders disconnected and connected on-chain states", async ({ page }) => {
  await page.goto("/profile");
  await expect(
    page.getByText("No completed courses yet. Keep learning to unlock credentials.").first()
  ).toBeVisible();

  await connectBurnerWallet(page);
  await expect(page.getByText("Loading on-chain credentials...")).toBeHidden({ timeout: 10_000 });
  await expect(page.getByRole("link", { name: "Open Certificate" }).first()).toBeVisible();
  await expect(page.getByText("First Enrollment")).toBeVisible();
});

test("certificate page renders disconnected and connected verification states", async ({ page }) => {
  await page.goto(`/certificates/${knownCredentialAsset}`);
  await expect(
    page.getByText("Connect your wallet to verify whether this credential belongs to your profile.")
  ).toBeVisible();

  await connectBurnerWallet(page);
  await page.goto(`/certificates/${knownCredentialAsset}`);
  await expect(page.getByText("Credential is linked to your wallet enrollment records.")).toBeVisible();

  await page.goto(`/certificates/${unknownCredentialAsset}`);
  await expect(
    page.getByText("This asset was not found in the connected wallet's credential enrollments.")
  ).toBeVisible();
});
