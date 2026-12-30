import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { server } from "@/test/server.js";
import { renderWithProviders } from "@/test/render.jsx";
import ReconcileButton from "./ReconcileButton.jsx";

const txn = { id: "txn-002", version: 1, status: "pending" };

test("offers Reconcile to an analyst", async () => {
    renderWithProviders(<ReconcileButton txn={txn} />);
    expect(await screen.findByRole("button", { name: "Reconcile" })).toBeInTheDocument();
});

test("shows a viewer the status, with no Reconcile button", async () => {
    server.use(http.get("*/auth/me", () =>
        HttpResponse.json({ name: "Jane Doe", email: "janedoe@example.com", roles: ["viewer"] })));
    renderWithProviders(<ReconcileButton txn={txn} />);
    expect(await screen.findByText(/pending/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reconcile" })).not.toBeInTheDocument();
});
