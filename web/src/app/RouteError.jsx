import { Button, NonIdealState } from "@blueprintjs/core";
import { isRouteErrorResponse, useRouteError } from "react-router";

/** Route-level error boundary: a crash in one page shows this instead of a blank app. */
export function RouteError() {
    const error = useRouteError();
    const description = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
            ? error.message
            : "Unknown error";
    if (import.meta.env.DEV) console.error(error);

    return (
        <NonIdealState
            icon="error"
            title="Something went wrong on this page"
            description={description}
            // A full reload also recovers from a failed lazy chunk (for example after a new deploy).
            action={<Button icon="refresh" text="Reload" onClick={() => window.location.reload()} />}
        />
    );
}