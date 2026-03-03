import { expect, test } from "@playwright/test";
import { connectBurnerWallet, mockBackendValidation } from "./utils";

const fullCompletionSeed = {
  "course-solana-fundamentals": {
    courseId: "course-solana-fundamentals",
    enrolledAt: "2026-03-03T09:00:00.000Z",
    completedLessonIds: [
      "lesson-runtime",
      "challenge-account-map",
      "lesson-ix-flow",
    ],
  },
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("academy.locale", "en");
    window.localStorage.removeItem("academy.progress.v1");
    window.localStorage.removeItem("academy.streak.v1");
  });
});

test("lesson completion handles backend rejection", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "academy.progress.v1",
      JSON.stringify({
        "course-solana-fundamentals": {
          courseId: "course-solana-fundamentals",
          enrolledAt: "2026-03-03T09:00:00.000Z",
          completedLessonIds: ["lesson-runtime"],
        },
      })
    );
  });

  await mockBackendValidation(page, "/api/validation/complete-lesson", {
    approved: false,
    reason: "Challenge result failed validation.",
  });

  await page.goto("/courses/solana-fundamentals/lessons/challenge-account-map");
  await page.locator("textarea").fill(`export function signerAccount() { return "wallet_signer"; }`);
  await page.getByRole("button", { name: "Run Tests" }).click();
  await expect(page.getByText("All test cases passed. You can mark this lesson as complete.")).toBeVisible();
  await page.getByRole("button", { name: "Mark Complete" }).click();
  await expect(page.getByText("Challenge result failed validation.")).toBeVisible();
});

test("lesson completion handles backend approval", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "academy.progress.v1",
      JSON.stringify({
        "course-solana-fundamentals": {
          courseId: "course-solana-fundamentals",
          enrolledAt: "2026-03-03T09:00:00.000Z",
          completedLessonIds: ["lesson-runtime"],
        },
      })
    );
  });

  await mockBackendValidation(page, "/api/validation/complete-lesson", {
    approved: true,
    txIntent: "complete_lesson:course-solana-fundamentals:challenge-account-map",
  });

  await page.goto("/courses/solana-fundamentals/lessons/challenge-account-map");
  await page.locator("textarea").fill(`export function signerAccount() { return "wallet_signer"; }`);
  await page.getByRole("button", { name: "Run Tests" }).click();
  await expect(page.getByText("All test cases passed. You can mark this lesson as complete.")).toBeVisible();
  await page.getByRole("button", { name: "Mark Complete" }).click();
  await expect(
    page.getByText(/Completion validated by (backend co-signature|local fallback) service\./)
  ).toBeVisible();
});

test("course finalization handles backend rejection", async ({ page }) => {
  await page.addInitScript((seed) => {
    window.localStorage.setItem("academy.progress.v1", JSON.stringify(seed));
  }, fullCompletionSeed);

  await mockBackendValidation(page, "/api/validation/finalize-course", {
    approved: false,
    reason: "Course must be 100% complete before finalization.",
  });

  await page.goto("/courses/solana-fundamentals");
  await connectBurnerWallet(page);
  await page.getByRole("button", { name: "Finalize Course (Backend Validation)" }).click();
  await expect(page.getByText("Course must be 100% complete before finalization.")).toBeVisible();
});

test("course finalization handles backend approval", async ({ page }) => {
  await page.addInitScript((seed) => {
    window.localStorage.setItem("academy.progress.v1", JSON.stringify(seed));
  }, fullCompletionSeed);

  await mockBackendValidation(page, "/api/validation/finalize-course", {
    approved: true,
    txIntent: "finalize_course:course-solana-fundamentals",
  });

  await page.goto("/courses/solana-fundamentals");
  await connectBurnerWallet(page);
  await page.getByRole("button", { name: "Finalize Course (Backend Validation)" }).click();
  await expect(page.getByText("Course finalization approved by backend signer service.")).toBeVisible();
});

test("achievement claim handles backend rejection and approval", async ({ page }) => {
  let callCount = 0;
  await page.route("http://localhost:4000/api/validation/claim-achievement", async (route) => {
    callCount += 1;
    const approved = callCount > 1;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        approved,
        reason: approved ? undefined : "Wallet is required for achievement claims.",
        txIntent: approved ? "award_achievement:challenge-solver" : undefined,
        mode: "remote",
        timestamp: new Date().toISOString(),
      }),
    });
  });

  await page.goto("/profile");
  await connectBurnerWallet(page);
  const claimButton = page.getByRole("button", { name: "Claim (Stub)" }).first();
  await claimButton.click();
  await expect(page.getByText("Wallet is required for achievement claims.")).toBeVisible();

  await claimButton.click();
  await expect(page.getByText(/validated by backend signer service\./)).toBeVisible();
});
