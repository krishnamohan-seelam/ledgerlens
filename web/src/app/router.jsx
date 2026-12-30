import { createBrowserRouter, Navigate } from "react-router";
import { RequireAuth } from "@/features/auth/index.js";
import { AppLayout } from "./AppLayout.jsx";
import { AppLoading } from "./AppLoading.jsx";
import { NotFound } from "./Notfound.jsx";
import { RouteError } from "./RouteError.jsx";

export const router = createBrowserRouter([
    {
        path: "/",
        // Nothing inside renders until we know who is signed in.
        element: <RequireAuth><AppLayout /></RequireAuth>,
        HydrateFallback: AppLoading,
        // Last resort: errors in AppLayout itself. This replaces the whole screen.
        errorElement: <RouteError />,
        children: [
            {
                // Pathless layout route: errors in any page render INSIDE AppLayout, so the navbar stays.
                errorElement: <RouteError />,
                children: [
                    { index: true, element: <Navigate to="/transactions" replace /> },
                    {
                        path: "transactions",
                        // lazy(): this feature becomes its own chunk, downloaded on the first visit.
                        lazy: async () => ({ Component: (await import("../features/transactions/routes.jsx")).TransactionsPage }),
                        children: [
                            // Nested, not a sibling: the list stays mounted and the drawer renders in its <Outlet />.
                            {
                                path: ":txnId",
                                lazy: async () => ({ Component: (await import("../features/transactions/routes.jsx")).TxnDetailRoute }),
                            },
                        ],
                    },
                    {
                        path: "accounts",
                        lazy: async () => ({ Component: (await import("../features/accounts/routes.jsx")).AccountsPage }),
                    },
                    { path: "*", Component: NotFound },
                ],
            },
        ],
    },
]);