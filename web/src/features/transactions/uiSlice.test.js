import { expect, test } from "vitest";
import { dateRangeChanged, defaultTxnUi, rowToggled, txnUiReducer } from "./uiSlice.js";

test("toggling a row twice selects it, then unselects it", () => {
    const once = txnUiReducer(defaultTxnUi, rowToggled("txn-002"));
    expect(once.selectedIds).toEqual(["txn-002"]);

    const twice = txnUiReducer(once, rowToggled("txn-002"));
    expect(twice.selectedIds).toEqual([]);
});

test("an emptied date input is stored as null", () => {
    const state = txnUiReducer(defaultTxnUi, dateRangeChanged({ from: "", to: "2026-03-31" }));
    expect(state).toMatchObject({ dateFrom: null, dateTo: "2026-03-31" });
});