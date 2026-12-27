import { expect, test } from "@playwright/test";

test("analyst reconciles a pending transaction", async ({ page }) => {
    await page.goto("/transactions?status=pending");

    // The real data changes as you use the app, so take whichever pending row is first.
    // Ask for a row that says "pending": the loading skeleton also has table rows.
    const firstRow = page.getByRole("row", { name: /pending/ }).first();
    const name = await firstRow.locator("td").nth(2).innerText();
    await firstRow.getByText(name).click();

    // The API fails about 1 time in 5 on purpose, and the UI shows success before the server
    // answers. So check the server's response, and click again if it said no.
    await expect(async () => {
        const reply = page.waitForResponse((r) => r.url().endsWith("/reconcile"));
        await page.getByRole("button", { name: "Reconcile" }).click();
        expect((await reply).status()).toBe(200);
    }).toPass({ timeout: 20_000 });

    // After a reload the row must still be gone from "pending": the server really saved it.
    await page.goto("/transactions?status=pending");
    await expect(page.getByRole("row", { name: /pending/ }).first()).toBeVisible();
    await expect(page.getByRole("row", { name })).toHaveCount(0);
});