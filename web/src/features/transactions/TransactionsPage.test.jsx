// src/features/transactions/TransactionsPage.test.jsx
import { screen, waitForElementToBeRemoved, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { renderWithProviders } from "@/test/render.jsx";
import { server } from "@/test/server.js";
import { TransactionsPage, TxnDetailRoute } from "./routes.jsx";

// Same nesting as app/router.jsx: the drawer is a child route of the list.
function renderPage(route = "/transactions") {
    return renderWithProviders(<TransactionsPage />, {
        route,
        path: "/transactions",
        children: [{ path: ":txnId", element: <TxnDetailRoute /> }],
    });
}

/** @param {RegExp} name */
const findRow = (name) => screen.findByRole("row", { name });

test("lists the transactions returned by the API", async () => {
    renderPage();

    expect(await findRow(/acme supplies/i)).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /tata insurance/i })).toBeInTheDocument();
});

test("?status=pending in the URL shows only pending rows", async () => {
    renderPage("/transactions?status=pending");

    expect(await findRow(/acme logistics/i)).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /tata insurance/i })).not.toBeInTheDocument();
});

test("typing in the search box narrows the list", async () => {
    const { user } = renderPage();
    await findRow(/tata insurance/i);

    await user.type(screen.getByPlaceholderText(/filter by counterparty/i), "acme");

    // The search is debounced by 500 ms, so wait for the row to go.
    await waitForElementToBeRemoved(() => screen.queryByRole("row", { name: /tata insurance/i }));
    expect(screen.getByRole("row", { name: /acme supplies/i })).toBeInTheDocument();
});

test("reconciling from the drawer updates the table row", async () => {
    const { user } = renderPage();
    const row = await findRow(/acme logistics/i);

    await user.click(within(row).getByText("Acme Logistics")); // opens the drawer
    await user.click(await screen.findByRole("button", { name: "Reconcile" }));

    expect(await within(row).findByText("reconciled")).toBeInTheDocument();
});

test("the row updates before the server has answered (optimistic update)", async () => {
    server.use(http.post("*/api/v1/transactions/:id/reconcile", () => delay("infinite")));
    const { user } = renderPage("/transactions/txn-002");
    const row = await findRow(/acme logistics/i);

    await user.click(await screen.findByRole("button", { name: "Reconcile" }));

    expect(await within(row).findByText("reconciled")).toBeInTheDocument();
});

test("a failed reconcile rolls the row back and says so", async () => {
    server.use(
        http.post("*/api/v1/transactions/:id/reconcile", () => new HttpResponse(null, { status: 503 })),
    );
    const { user } = renderPage("/transactions/txn-002");
    const row = await findRow(/acme logistics/i);

    await user.click(await screen.findByRole("button", { name: "Reconcile" }));

    expect(await screen.findByText(/could not reconcile/i)).toBeInTheDocument();
    expect(within(row).getByText("pending")).toBeInTheDocument();
});

test("shows an error, and Try again loads the list", async () => {
    server.use(
        http.get("*/api/v1/transactions", () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    const { user } = renderPage();
    expect(await screen.findByText(/couldn't load transactions/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(await findRow(/acme supplies/i)).toBeInTheDocument();
});

test("shows an empty state when there are no transactions", async () => {
    server.use(
        http.get("*/api/v1/transactions", () => HttpResponse.json({ items: [], nextCursor: null })),
    );
    renderPage();

    expect(await screen.findByText(/no transactions match/i)).toBeInTheDocument();
});