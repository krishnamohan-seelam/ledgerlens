// web/e2e/auth.setup.js  -  sign in through Keycloak once, and save the cookies for the other tests.
import { expect, test as setup } from "@playwright/test";

setup("sign in as analyst", async ({ page }) => {
    await page.goto("/auth/login?next=/transactions");
    await page.getByLabel(/username/i).fill(process.env.E2E_USER ?? "johndoe");
    await page.locator("#password").fill(process.env.E2E_PASSWORD ?? "johndoe-dev-1"); // local Keycloak only
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForURL("**/transactions");
    expect((await page.request.get("/auth/me")).status()).toBe(200);
    await page.context().storageState({ path: "e2e/.auth/analyst.json" });
});
