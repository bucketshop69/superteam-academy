import { type Page } from "@playwright/test";

export async function connectBurnerWallet(page: Page) {
  await page.getByRole("button", { name: "Connect Wallet" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /burner wallet/i }).click();
  await page.getByRole("button", { name: "Disconnect" }).waitFor({ state: "visible" });
}

export async function mockBackendValidation(
  page: Page,
  path: string,
  response: {
    approved: boolean;
    reason?: string;
    txIntent?: string;
  }
) {
  await page.route(`http://localhost:4000${path}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ...response,
        mode: "remote",
        timestamp: new Date().toISOString(),
      }),
    });
  });
}
