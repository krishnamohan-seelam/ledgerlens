import { Spinner } from "@blueprintjs/core";

/** Shown while the first lazy route's chunk downloads (without it, React Router warns in dev). */
export function AppLoading() {
    return <Spinner style={{ marginTop: 120 }} />;
}