/**
 * Turns an RTK Query error into one line for the UI.
 * @param {unknown} error
 * @returns {string}
 */
export function describeError(error) {
    if (error && typeof error === "object" && "status" in error) {
        // PARSING_ERROR carries the real HTTP status in originalStatus (e.g. the Vite proxy's empty 500).
        const status = "originalStatus" in error ? error.originalStatus : error.status;
        if (typeof status === "number") {
            const detail = /** @type {any} */ (error).data?.detail;
            return typeof detail === "string" ? detail : `Server responded ${status}`;
        }
    }
    return "Network problem. Is the API running?";
}