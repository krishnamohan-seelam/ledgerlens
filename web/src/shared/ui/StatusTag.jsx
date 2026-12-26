import { Tag } from "@blueprintjs/core";

/**
 * The one place that decides which colour each transaction status gets.
 * (Moved here from shared/lib/status.js, which nothing else needs any more.)
 * @type {Record<string, import("@blueprintjs/core").Intent>}
 */
const INTENT = {
    pending: "warning",
    reconciled: "success",
    void: "none",
};

/** @param {{ status: string }} props */
export function StatusTag({ status }) {
    return (
        <Tag minimal round intent={INTENT[status] ?? "none"}>
            {status}
        </Tag>
    );
}