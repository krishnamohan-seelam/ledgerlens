import { useSearchParams } from "react-router";

export const STATUSES = /** @type {const} */ (["all", "pending", "reconciled", "void"]);
/** @typedef {typeof STATUSES[number]} StatusFilter */

/**
 * The shareable part of the list view, read from and written to the URL:
 *   /transactions?status=pending&cursor=10
 * Bookmarkable, survives a refresh, and Back/Forward step through filter and page changes.
 */
export function useTxnFilters() {
    const [params, setParams] = useSearchParams();
    const raw = params.get("status");
    // The URL is user input: anything unknown falls back to "all" instead of reaching the API.
    /** @type {StatusFilter} */
    const status = STATUSES.find((s) => s === raw) ?? "all";
    const cursor = params.get("cursor") ?? undefined;

    /** @param {StatusFilter} s */
    const setStatus = (s) =>
        setParams((p) => {
            if (s === "all") p.delete("status"); // keep the default URL clean
            else p.set("status", s);
            p.delete("cursor"); // a new filter starts again at page 1
            return p;
        });

    /** @param {string | null | undefined} c */
    const setCursor = (c) =>
        setParams((p) => {
            if (c) p.set("cursor", c);
            else p.delete("cursor");
            return p;
        });

    return { status, cursor, setStatus, setCursor };
}