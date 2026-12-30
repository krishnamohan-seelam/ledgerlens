import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, expect, test } from "vitest";
import { server } from "@/test/server.js";
import { renderWithProviders } from "@/test/render.jsx";
import { UserMenu } from "./UserMenu.jsx";

afterEach(() => {
    document.cookie = "csrf=; max-age=0";
    window.location.hash = "";
});

test("signs out with the CSRF token and follows the logout URL", async () => {
    document.cookie = "csrf=test-token";
    let sentToken;
    server.use(
        http.post("*/auth/logout", ({ request }) => {
            sentToken = request.headers.get("x-csrf-token");
            return HttpResponse.json({ logoutUrl: "#signed-out" }); // jsdom can follow a hash
        }),
    );
    const { user } = renderWithProviders(<UserMenu />);

    await user.click(await screen.findByRole("button", { name: /John Doe/ }));
    await user.click(await screen.findByText("Sign out"));

    await waitFor(() => expect(window.location.hash).toBe("#signed-out"));
    expect(sentToken).toBe("test-token");
});
