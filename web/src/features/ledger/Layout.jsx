import { useState } from "react";
import { Classes } from "@blueprintjs/core";
import { SAMPLE_TXNS } from "../../sample.js";
import AppNavBar from "./AppNavBar.jsx";
import FilterBar from "./FilterBar.jsx";
import TransactionTable from "./TransactionTable.jsx";
import TotalsCard from "./TotalsCard.jsx";
import TxnDetails from "./TxnDetails.jsx";

/**
 * Owns all shared UI state and derives the visible rows once per render.
 * Children receive props and callbacks only.
 */
export default function Layout() {
  const [query, setQuery] = useState("");
  // Lives here because FilterBar sets it and the rows derivation below reads it:
  // Layout is their closest common parent.
  const [statusFilter, setStatusFilter] = useState("all");
  const [dark, setDark] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Derived during render: not stored in state, no effect.
  const needle = query.trim().toLowerCase();
  const rows = SAMPLE_TXNS.filter(
    (t) =>
      (statusFilter === "all" || t.status === statusFilter) &&
      (t.counterparty ?? "").toLowerCase().includes(needle),
  );

  // Store only the id; derive the object so it can never go stale.
  // Search the full list so a filter can't make the drawer vanish.
  const selectedTxn = SAMPLE_TXNS.find((t) => t.id === selectedId);

  return (
    <div className={dark ? `app ${Classes.DARK}` : "app"}>
      <AppNavBar dark={dark} onToggleDark={() => setDark((d) => !d)} />
      <main className="app-main">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          status={statusFilter}
          onStatusChange={setStatusFilter}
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
        />
      )}
    </div>
  );
}
