import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, test, vi } from "vitest";
import { redirectToLogin } from "@/shared/api/auth.js";
import { server } from "@/test/server.js";
import { renderWithProviders } from "@/test/render.jsx";
import { RequireAuth } from "./RequireAuth.jsx";

// jsdom can't navigate, so replace the redirect and check that it was asked for.
vi.mock("@/shared/api/auth.js", async (original) => ({ ...(await original()), redirectToLogin: vi.fn() }));

const guarded = <RequireAuth role="analyst"><p>Secret ledger</p></RequireAuth>;
/** @param {Record<string, unknown>} body @param {number} [status] */
const meReturns = (body, status = 200) =>
    server.use(http.get("*/auth/me", () => HttpResponse.json(body, { status })));

test("shows the page to a user with the role", async () => {
    meReturns({ name: "John Doe", email: "johndoe@example.com", roles: ["analyst"] });
    renderWithProviders(guarded);
    expect(await screen.findByText("Secret ledger")).toBeInTheDocument();
});

test("blocks a viewer", async () => {
    meReturns({ name: "Jane Doe", email: "janedoe@example.com", roles: ["viewer"] });
    renderWithProviders(guarded);
    expect(await screen.findByText("No access")).toBeInTheDocument();
    expect(screen.queryByText("Secret ledger")).not.toBeInTheDocument();
});

test("sends an anonymous user to sign in", async () => {
    meReturns({ status: 401 }, 401);
    renderWithProviders(guarded);
    await waitFor(() => expect(redirectToLogin).toHaveBeenCalled());
    expect(screen.queryByText("Secret ledger")).not.toBeInTheDocument();
});

test("fails closed when the session cannot be checked", async () => {
    meReturns({ status: 500 }, 500);
    renderWithProviders(guarded);
    expect(await screen.findByText("Can't check your session")).toBeInTheDocument();
    expect(screen.queryByText("Secret ledger")).not.toBeInTheDocument();
});
