// web/src/features/auth/RequireAuth.jsx
import { Button, NonIdealState, Spinner } from "@blueprintjs/core";
import { useGetMeQuery } from "./api.js";

/** @param {{ children: import("react").ReactNode, role?: string }} props */
export function RequireAuth({ children, role }) {
    const { data: me, error, isLoading, refetch } = useGetMeQuery(undefined);

    if (isLoading) return <Spinner aria-label="Checking your session" />;
    if (!me) {
        // 401: baseQuery is already navigating to the sign-in page, so draw nothing.
        if (error && "status" in error && error.status === 401) return null;
        return (
            <NonIdealState icon="error" title="Can't check your session"
                action={<Button text="Try again" onClick={() => refetch()} />} />
        );
    }
    if (role && !me.roles.includes(role)) return <NonIdealState icon="lock" title="No access" />;
    return children;
}