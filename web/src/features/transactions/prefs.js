import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";
import { densityToggled, dateRangeChanged } from "./uiSlice.js";

// Moved here from app/listener.js: what to persist is a decision of this feature, not of the app shell.
const PREFS_KEY = "ll-prefs";

/** "When X happens, also do Y": persist view preferences. The selection is deliberately not saved,
 * and the status filter is not saved either: it lives in the URL now, so a link or Back restores it. */
export const txnPrefsListener = createListenerMiddleware();

txnPrefsListener.startListening({
    matcher: isAnyOf(densityToggled, dateRangeChanged),
    effect: (_action, api) => {
        const { density, dateFrom, dateTo } =
            /** @type {import("./uiSlice.js").WithTxnUi} */ (api.getState()).txnUi;
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify({ density, dateFrom, dateTo }));
        } catch { /* storage full or blocked: preferences just won't persist */ }
    },
});

/**
 * Read saved prefs back; returns {} on any failure so the app always starts.
 * @returns {Partial<import("./uiSlice.js").TxnUiState>}
 */
export function loadTxnPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}");
        /** @type {Partial<import("./uiSlice.js").TxnUiState>} */
        const out = {};
        if (p.density === "compact" || p.density === "regular") out.density = p.density;
        if (typeof p.dateFrom === "string") out.dateFrom = p.dateFrom;
        if (typeof p.dateTo === "string") out.dateTo = p.dateTo;
        return out;
    } catch {
        return {};
    }
}