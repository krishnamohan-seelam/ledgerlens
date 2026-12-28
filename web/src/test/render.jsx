// src/test/render.jsx
import { BlueprintProvider } from "@blueprintjs/core";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router";
import { makeStore } from "@/app/store.js";

/**
 * Render `ui` with the same providers main.jsx uses, plus an in-memory URL.
 * @param {import("react").ReactNode} ui
 * @param {{ route?: string, path?: string, children?: import("react-router").RouteObject[] }} [options]
 */
export function renderWithProviders(ui, { route = "/", path = "*", children } = {}) {
    const store = makeStore();
    const router = createMemoryRouter([{ path, element: ui, children }], { initialEntries: [route] });
    return {
        store,
        router,
        user: userEvent.setup(),
        ...render(
            <Provider store={store}>
                <BlueprintProvider>
                    <RouterProvider router={router} />
                </BlueprintProvider>
            </Provider>,
        ),
    };
}