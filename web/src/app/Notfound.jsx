import { NonIdealState } from "@blueprintjs/core";
import { Link } from "react-router";

export function NotFound() {
    return (
        <NonIdealState
            icon="path-search"
            title="Page not found"
            action={<Link to="/transactions">Go to transactions</Link>}
        />
    );
}