import { HTMLTable, NonIdealState } from "@blueprintjs/core";
import TxnRow from "./TxnRow.jsx";

/**
 * Table of transactions, or an empty state when nothing matches.
 * @param {{
 *   rows: import("../../shared/api/schema.js").Transaction[],
 *   selectedId: string | null,
 *   onSelect: (id: string) => void
 * }} props
 */
export default function TransactionTable({ rows, selectedId, onSelect }) {
  if (rows.length === 0) {
    return <NonIdealState icon="search" title="No transactions match" />;
  }

  return (
    <HTMLTable striped interactive style={{ width: "100%" }}>
      <thead>
        <tr>
          <th>Date</th>
          <th>Counterparty</th>
          <th>Status</th>
          <th style={{ textAlign: "right" }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <TxnRow key={t.id} t={t} selected={t.id === selectedId} onSelect={onSelect} />
        ))}
      </tbody>
    </HTMLTable>
  );
}
