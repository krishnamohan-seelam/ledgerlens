import { createSelector, createSlice } from "@reduxjs/toolkit";

/**
 * View state that is NOT worth sharing in a link: the date range, row density and checkbox selection.
 * The status filter and page cursor moved to the URL (see useTxnFilters.js).
 * Dates are ISO "YYYY-MM-DD" strings (same shape as Transaction.bookedAt), or null for open-ended.
 * @typedef {{
 *   dateFrom: string | null,
 *   dateTo: string | null,
 *   density: "regular" | "compact",
 *   selectedIds: string[],
 * }} TxnUiState
 */


/** @type {TxnUiState} */
export const defaultTxnUi = {
    dateFrom: null,
    dateTo: null,
    density: "regular",
    selectedIds: [],
};

const txnUiSlice = createSlice({
    name: "txnUi",
    initialState: defaultTxnUi,
    reducers: {
        /** @param {import("@reduxjs/toolkit").PayloadAction<{ from: string | null, to: string | null }>} action */
        dateRangeChanged(state, action) {
            state.dateFrom = action.payload.from || null;
            state.dateTo = action.payload.to || null;
        },
        densityToggled(state) {
            state.density = state.density === "compact" ? "regular" : "compact";
        },
        /** @param {import("@reduxjs/toolkit").PayloadAction<string>} action */
        rowToggled(state, action) {
            const id = action.payload;
            const i = state.selectedIds.indexOf(id);
            if (i === -1) state.selectedIds.push(id);
            else state.selectedIds.splice(i, 1);
        },
        // Replace the selection with these ids (header checkbox: select all visible rows).
        /** @param {import("@reduxjs/toolkit").PayloadAction<string[]>} action */
        rowsSelected(state, action) {
            state.selectedIds = action.payload;
        },
        selectionCleared(state) {
            state.selectedIds = [];
        },
    },
});

export const {
    dateRangeChanged, densityToggled,
    rowToggled, rowsSelected, selectionCleared,
} = txnUiSlice.actions;

/** @typedef {{ txnUi: TxnUiState }} WithTxnUi */

/** @param {WithTxnUi} state */
export const selectDateFrom = (state) => state.txnUi.dateFrom;
/** @param {WithTxnUi} state */
export const selectDateTo = (state) => state.txnUi.dateTo;
/** @param {WithTxnUi} state */
export const selectDensity = (state) => state.txnUi.density;
/** @param {WithTxnUi} state */
export const selectSelectedIds = (state) => state.txnUi.selectedIds;

// Memoized derived data: recomputed only when selectedIds changes by reference.
export const selectSelectedCount = createSelector([selectSelectedIds], (ids) => ids.length);
export const selectSelectedIdSet = createSelector([selectSelectedIds], (ids) => new Set(ids));

export const txnUiReducer = txnUiSlice.reducer;