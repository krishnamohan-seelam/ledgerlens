// web/src/shared/api/events.js
import { redirectToLogin } from "./auth.js";
import { TransactionSchema } from "./schema.js";

/** @typedef {{ onTxn: (txn: import("./schema.js").Transaction) => void, onReconnect: () => void }} TxnListener */

/** @type {Set<TxnListener>} */
const listeners = new Set();
/** @type {EventSource | null} */
let source = null;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let retry;
let dropped = false;

function connect() {
    const es = new EventSource("/api/v1/events");
    source = es;
    es.addEventListener("txn", (e) => {
        const txn = TransactionSchema.parse(JSON.parse(e.data));
        listeners.forEach((l) => l.onTxn(txn));
    });
    es.addEventListener("open", () => {
        if (dropped) listeners.forEach((l) => l.onReconnect()); // events were probably missed
        dropped = false;
    });
    es.addEventListener("error", () => {
        dropped = true;
        // The browser retries by itself, except after an error status (the Vite proxy while the API restarts).
        if (es.readyState !== EventSource.CLOSED) return;
        // EventSource hides the status code, so ask: is it the API restarting, or has the session ended?
        fetch("/auth/me").then((res) => res.status === 401 && redirectToLogin(), () => {});
        retry = setTimeout(connect, 5000);
    });
}

/**
 * One connection per tab, shared by every cache entry. Returns the unsubscribe function.
 * @param {TxnListener} listener
 */
export function subscribeTxnEvents(listener) {
    if (typeof EventSource === "undefined") return () => { }; // jsdom has no EventSource
    listeners.add(listener);
    if (!source) connect();
    return () => {
        listeners.delete(listener);
        if (listeners.size) return;
        clearTimeout(retry);
        source?.close();
        source = null;
        dropped = false;
    };
}
