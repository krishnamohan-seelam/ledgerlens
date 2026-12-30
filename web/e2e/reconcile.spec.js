import { expect, test } from "@playwright/test";

test("analyst reconciles a pending transaction", async ({ page }) => {
    // The data changes as you use the app and names repeat, so make a row only this run knows about.
    const name = `E2E ${Date.now()}`;
    // page.request sends the session cookie, but the CSRF header is our job, as it is in baseApi.
    const csrf = (await page.context().cookies()).find((c) => c.name === "csrf")?.value ?? "";
    const created = await page.request.post("/api/v1/transactions", {
        headers: { "Idempotency-Key": crypto.randomUUID(), "X-CSRF-Token": csrf },
        data: { counterparty: name, amountMinor: 100, currency: "INR", bookedAt: "2026-01-01" },
    });
    expect(created.status()).toBe(201);

    // The list is newest first, so the new row is on page 1.
    await page.goto("/transactions?status=pending");
    await page.getByRole("row", { name }).getByText(name).click();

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
