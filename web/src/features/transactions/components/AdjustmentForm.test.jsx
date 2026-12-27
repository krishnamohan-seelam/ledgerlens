// src/features/transactions/components/AdjustmentForm.test.jsx
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { renderWithProviders } from "@/test/render.jsx";
import { server } from "@/test/server.js";
import AdjustmentForm from "./AdjustmentForm.jsx";

test("shows validation messages and sends nothing when the form is empty", async () => {
    // No POST handler exists, and the test never needs one: validation stops the submit.
    const { user } = renderWithProviders(<AdjustmentForm />);

    await user.click(screen.getByRole("button", { name: /save adjustment/i }));

    expect(await screen.findByText("At least 2 characters")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
});

test("shows a server 422 message under the matching field", async () => {
    server.use(
        http.post("*/api/v1/transactions", () =>
            HttpResponse.json(
                { detail: [{ loc: ["body", "amountMinor"], msg: "Amount exceeds the limit" }] },
                { status: 422 },
            ),
        ),
    );
    const { user } = renderWithProviders(<AdjustmentForm />);

    await user.type(screen.getByLabelText("Counterparty"), "Acme Traders");
    await user.type(screen.getByLabelText(/^amount/i), "1250.50");
    await user.type(screen.getByLabelText("Booked on"), "2026-12-01");
    await user.click(screen.getByRole("button", { name: /save adjustment/i }));

    expect(await screen.findByText("Amount exceeds the limit")).toBeInTheDocument();
});