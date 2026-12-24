import { useState } from "react";
import { Button, Classes, Dialog, NonIdealState, ProgressBar } from "@blueprintjs/core";
import { useSelector } from "react-redux";
import AppNavBar from "./AppNavBar.jsx";
import FilterBar from "./FilterBar.jsx";
import TransactionTable from "./TransactionTable.jsx";
import TransactionTableSkeleton from "./TransactionTableSkeleton.jsx";
import TotalsCard from "./TotalsCard.jsx";
import TxnDetails from "./TxnDetails.jsx";
import TransactionControls from "../transactions/TransactionControls.jsx";
import AdjustmentForm from "../transactions/AdjustmentForm.jsx";
import { useGetTxnsQuery, txnListArgs } from "../transactions/api.js";
import { selectDateFrom, selectDateTo, selectStatusFilter } from "../transactions/uiSlice.js";
import { useDebouncedValue } from "../../shared/hooks/usedebouncedValue.js";
import { describeError } from "../../shared/api/error.js";

/** @type {import("../../shared/api/schema.js").Transaction[]} */
const NO_ROWS = [];

/**
 * Owns the view state and derives the visible rows once per render.
 * Server data comes from the RTK Query cache; this component never copies it into state.
 */
export default function Layout() {
  // `query` stays local on purpose: it changes on every keystroke, only FilterBar and this
  // derivation use it, and it is throwaway (not worth persisting or replaying in DevTools).
  const [query, setQuery] = useState("");
  // Shared, persisted view state lives in the Redux uiSlice.
  const statusFilter = useSelector(selectStatusFilter);
  const dateFrom = useSelector(selectDateFrom);
  const dateTo = useSelector(selectDateTo);
  const [dark, setDark] = useState(false);
  const [selectedId, setSelectedId] = useState(/** @type {string | null} */(null));
  const [adjustOpen, setAdjustOpen] = useState(false);

  // Server state. The status filter is part of the cache key, so each filter has its own entry.
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetTxnsQuery(txnListArgs(statusFilter));
  const txns = data?.items ?? NO_ROWS;

  const debouncedQuery = useDebouncedValue(query.trim(), 500);
  // Derived during render: not stored in state, no effect.
  const needle = debouncedQuery.trim().toLowerCase();
  const rows = txns.filter(
    (t) =>
      // `data` still holds the previous filter's rows while the new ones load, so keep this check.
      (statusFilter === "all" || t.status === statusFilter) &&
      (!dateFrom || t.bookedAt >= dateFrom) && // ISO dates compare correctly as strings
      (!dateTo || t.bookedAt <= dateTo) &&
      (t.counterparty ?? "").toLowerCase().includes(needle),
  );

  // Store only the id; derive the object so it can never go stale.
  // If a refetch drops the row (e.g. reconciled while viewing "pending"), the drawer closes.
  const selectedTxn = txns.find((t) => t.id === selectedId);

  // The five states of a data view: loading, error, empty (inside the table), refreshing, loaded.
  let content;
  if (isLoading) {
    content = <TransactionTableSkeleton rows={8} />;
  } else if (isError) {
    content = (
      <NonIdealState
        icon="error"
        title="Couldn't load transactions"
        description={describeError(error)}
        action={<Button icon="refresh" onClick={() => refetch()} text="Try again" />}
      />
    );
  } else {
    content = <TransactionTable rows={rows} selectedId={selectedId} onSelect={setSelectedId} />;
  }

  return (
    <div className={dark ? `app ${Classes.DARK}` : "app"}>
      <AppNavBar dark={dark} onToggleDark={() => setDark((d) => !d)} />
      <main className="app-main">
        <TransactionControls />
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <FilterBar query={query} onQueryChange={setQuery} />
          </div>
          <Button icon="add" intent="primary" text="New adjustment" onClick={() => setAdjustOpen(true)} />
        </div>
        {/* Reserved height, so the table doesn't jump when a background refetch starts */}
        <div style={{ height: 4 }}>{isFetching && !isLoading && <ProgressBar intent="primary" />}</div>
        {content}
        {!isLoading && !isError && <TotalsCard rows={rows} />}
      </main>
      {selectedTxn && (
        <TxnDetails
          key={selectedId}
          txn={selectedTxn}
          dark={dark}
          onClose={() => setSelectedId(null)}
        />
      )}
      <Dialog
        isOpen={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="New adjustment"
        // Dialogs render in a portal too, so they need the theme class themselves.
        className={dark ? Classes.DARK : undefined}
      >
        <div className={Classes.DIALOG_BODY}>
          <AdjustmentForm onDone={() => setAdjustOpen(false)} />
        </div>
      </Dialog>
    </div>
  );
}