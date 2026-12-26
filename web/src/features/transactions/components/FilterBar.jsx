import { HTMLSelect, InputGroup } from "@blueprintjs/core";
import { STATUSES, useTxnFilters } from "../useTxnFilters.js";

const LABELS = { all: "All", pending: "Pending", reconciled: "Reconciled", void: "Void" };
const STATUS_OPTIONS = STATUSES.map((value) => ({ value, label: LABELS[value] }));

/**
 * Search box (local state in the parent) and status filter (URL).
 * @param {{ query: string, onQueryChange: (value: string) => void }} props
 */
export default function FilterBar({ query, onQueryChange }) {
  const { status, setStatus } = useTxnFilters();
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <InputGroup
        style={{ flex: 1 }}
        leftIcon="search"
        value={query}
        onValueChange={onQueryChange}
        placeholder="Filter by counterparty…"
      />
      <HTMLSelect
        options={STATUS_OPTIONS}
        value={status}
        onChange={(e) =>
          setStatus(/** @type {import("../useTxnFilters.js").StatusFilter} */(e.currentTarget.value))
        }
      />
    </div>
  );
}