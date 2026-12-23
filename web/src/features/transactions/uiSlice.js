import { createSelector, createSlice } from "@reduxjs/toolkit";

// The state this slice owns. Exported so the store and tests can reuse it.
// Dates are ISO "YYYY-MM-DD" strings (same shape as Transaction.bookedAt), or null for open-ended.
// Everything here is plain/serializable: ids are strings, never Sets or Dates.
export const defaultTxnUi = {
    statusFilter: 'all',
    dateFrom: null,
    dateTo: null,
    density: 'regular',
    selectedIds: [],
}

const txnUiSlice = createSlice({
    name: 'txnUi',
    initialState: defaultTxnUi,
    reducers: {
        statusFilterChanged(state, action) {
            state.statusFilter = action.payload
        },
        dateRangeChanged(state, action) {
            state.dateFrom = action.payload.from || null
            state.dateTo = action.payload.to || null
        },
        densityToggled(state) {
            state.density = state.density === 'compact' ? 'regular' : 'compact'
        },
        rowToggled(state, action) {
            const id = action.payload
            const i = state.selectedIds.indexOf(id)
            if (i === -1) state.selectedIds.push(id)
            else state.selectedIds.splice(i, 1)
        },
        // Replace the selection with these ids (header checkbox: select all visible rows).
        rowsSelected(state, action) {
            state.selectedIds = action.payload
        },
        selectionCleared(state) {
            state.selectedIds = []
        },
    },
})

export const {
    statusFilterChanged, dateRangeChanged, densityToggled,
    rowToggled, rowsSelected, selectionCleared,
} = txnUiSlice.actions

export const selectStatusFilter = state => state.txnUi.statusFilter
export const selectDateFrom = state => state.txnUi.dateFrom
export const selectDateTo = state => state.txnUi.dateTo
export const selectDensity = state => state.txnUi.density
export const selectSelectedIds = state => state.txnUi.selectedIds

// Memoized derived data: recomputed only when selectedIds changes by reference.
export const selectSelectedCount = createSelector([selectSelectedIds], ids => ids.length)
export const selectSelectedIdSet = createSelector([selectSelectedIds], ids => new Set(ids))

export const txnUiReducer = txnUiSlice.reducer
