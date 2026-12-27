// src/features/transactions/components/TransactionControls.test.jsx
import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithProviders } from "@/test/render.jsx";
import TransactionControls from "./TransactionControls.jsx";

test("the density button switches between regular and compact", async () => {
    const { user } = renderWithProviders(<TransactionControls />);

    await user.click(screen.getByRole("button", { name: /density: regular/i }));

    expect(screen.getByRole("button", { name: /density: compact/i })).toBeInTheDocument();
});

test("Clear dates is disabled until a date is entered", async () => {
    const { user } = renderWithProviders(<TransactionControls />);
    const clear = screen.getByRole("button", { name: /clear dates/i });
    expect(clear).toBeDisabled();

    await user.type(screen.getByLabelText("From"), "2026-03-01");

    expect(clear).toBeEnabled();
});