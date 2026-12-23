import { useEffect, useState } from "react";
import { Classes } from "@blueprintjs/core";
import { getParsed } from "../../shared/lib/http.js";
import { PageSchema, TransactionSchema } from "../../shared/api/schema.js";
import AppNavBar from "./AppNavBar.jsx";
import FilterBar from "./FilterBar.jsx";
import TransactionTable from "./TransactionTable.jsx";
import TotalsCard from "./TotalsCard.jsx";
import TxnDetails from "./TxnDetails.jsx";
import TransactionControls from "../transactions/TransactionControls.jsx";
import { useSelector } from "react-redux";
import { selectDateFrom, selectDateTo, selectStatusFilter } from "../transactions/uiSlice.js";
import { useDebouncedValue } from "../../shared/hooks/usedebouncedValue.js";
import { API_BASE } from "../../shared/api/config.js";
import { sendJson } from "../../shared/lib/http.js";

const TXNS_URL = "http://localhost:8000/api/v1/transactions";
/**
 * Owns all shared UI state and derives the visible rows once per render.
 * Children receive props and callbacks only.
 */


export default function Layout() {

  // `query` stays local on purpose: it changes on every keystroke, only FilterBar and this
  // derivation use it, and it is throwaway (not worth persisting or replaying in DevTools).
  // Putting it in Redux would push each keypress through the global store.
  const [query, setQuery] = useState("");
  // Shared, persisted view state lives in the Redux uiSlice.
  const statusFilter = useSelector(selectStatusFilter);
  const dateFrom = useSelector(selectDateFrom);
  const dateTo = useSelector(selectDateTo);
  const [dark, setDark] = useState(false);
  const [selectedId, setSelectedId] = useState(/** @type {string | null} */(null));
  const [txns, setTxns] = useState(
    /** @type {import("../../shared/api/schema.js").Transaction[]} */([]),
  );

  useEffect(() => {
    let cancelled = false;
    getParsed(TXNS_URL, PageSchema(TransactionSchema))
      .then((page) => {
        if (!cancelled) setTxns(page.items);
      })
      .catch((err) => console.error("Failed to load transactions", err));
    return () => {
      cancelled = true;
    };
  }, []);
  const debouncedQuery = useDebouncedValue(query.trim(), 500)
  // Derived during render: not stored in state, no effect.
  const needle = debouncedQuery.trim().toLowerCase();
  const rows = txns.filter(
    (t) =>
      (statusFilter === "all" || t.status === statusFilter) &&
      (!dateFrom || t.bookedAt >= dateFrom) && // ISO dates compare correctly as strings
      (!dateTo || t.bookedAt <= dateTo) &&
      (t.counterparty ?? "").toLowerCase().includes(needle),
  );

  // Store only the id; derive the object so it can never go stale.
  // Search the full list so a filter can't make the drawer vanish.
  const selectedTxn = txns.find((t) => t.id === selectedId);

  /** Throws on failure so the caller (ReconcileButton) can show the rollback toast. */
  /** @param {string} id */
  async function reconcile(id) {
    await sendJson(`${API_BASE}/api/v1/transactions/${id}/reconcile`, "POST");
    setTxns((prev) => prev.map((t) => (t.id === id ? { ...t, status: "reconciled" } : t)));
  }

  /** Called by NoteForm after the PATCH succeeds. */
  /** @param {string} id @param {string} note */
  function handleNoteSaved(id, note) {
    setTxns((prev) => prev.map((t) => (t.id === id ? { ...t, note } : t)));
  }

  return (
    <div className={dark ? `app ${Classes.DARK}` : "app"}>
      <AppNavBar dark={dark} onToggleDark={() => setDark((d) => !d)} />
      <main className="app-main">
        <TransactionControls />
        <FilterBar
          query={query}
          onQueryChange={setQuery}
        />
        <TransactionTable rows={rows} selectedId={selectedId} onSelect={setSelectedId} />
        <TotalsCard rows={rows} />
      </main>
      {selectedTxn && (
        <TxnDetails
          key={selectedId}
          txn={selectedTxn}
          dark={dark}
          onClose={() => setSelectedId(null)}
          onReconcile={reconcile}
          onNoteSaved={handleNoteSaved}
        />
      )}
    </div>
  );
}
