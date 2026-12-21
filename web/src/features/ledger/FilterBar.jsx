import { HTMLSelect, InputGroup } from "@blueprintjs/core";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "reconciled", label: "Reconciled" },
  { value: "void", label: "Void" },
];

/**
 * Controlled search box and status filter; both values live in the parent.
 * @param {{
 *   query: string,
 *   onQueryChange: (value: string) => void,
 *   status: string,
 *   onStatusChange: (value: string) => void
 * }} props
 */
export default function FilterBar({ query, onQueryChange, status, onStatusChange }) {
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
        onChange={(e) => onStatusChange(e.currentTarget.value)}
      />
    </div>
  );
}
