import { HTMLSelect, InputGroup } from "@blueprintjs/core";
import { useDispatch, useSelector } from "react-redux";
import { selectStatusFilter, statusFilterChanged } from "../transactions/uiSlice.js";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "reconciled", label: "Reconciled" },
  { value: "void", label: "Void" },
];

/**
 * Search box (local state in the parent) and status filter (Redux).
 * @param {{ query: string, onQueryChange: (value: string) => void }} props
 */
export default function FilterBar({ query, onQueryChange }) {
  const dispatch = useDispatch();
  const status = useSelector(selectStatusFilter);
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
        onChange={(e) => dispatch(statusFilterChanged(e.currentTarget.value))}
      />
    </div>
  );
}
