import { Checkbox, HTMLTable, NonIdealState } from "@blueprintjs/core";
import { useDispatch, useSelector } from "react-redux";
import TxnRow from "./TxnRow.jsx";
import { rowToggled, rowsSelected, selectionCleared, selectDensity, selectSelectedIdSet } from "../transactions/uiSlice.js";

/**
 * Table of transactions, or an empty state when nothing matches.
 * @param {{
 *   rows: import("../../shared/api/schema.js").Transaction[],
 *   selectedId: string | null,
 *   onSelect: (id: string) => void
 * }} props
 */
export default function TransactionTable({ rows, selectedId, onSelect }) {
  // Row density comes from the Redux UI slice (set by TransactionControls).
  const density = useSelector(selectDensity);
  const dispatch = useDispatch();
  const checkedIds = useSelector(selectSelectedIdSet);

  if (rows.length === 0) {
    return <NonIdealState icon="search" title="No transactions match" />;
  }

  const checkedVisible = rows.filter((t) => checkedIds.has(t.id)).length;
  const allChecked = checkedVisible === rows.length;

  return (
    <HTMLTable striped interactive compact={density === "compact"} style={{ width: "100%" }}>
      <thead>
        <tr>
          <th style={{ width: 32 }}>
            <Checkbox
              aria-label="Select all visible rows"
              style={{ margin: 0 }}
              checked={allChecked}
              indeterminate={checkedVisible > 0 && !allChecked}
              onChange={() =>
                dispatch(allChecked ? selectionCleared() : rowsSelected(rows.map((t) => t.id)))
              }
            />
          </th>
          <th>Date</th>
          <th>Counterparty</th>
          <th>Status</th>
          <th style={{ textAlign: "right" }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <TxnRow
            key={t.id}
            t={t}
            selected={t.id === selectedId}
            checked={checkedIds.has(t.id)}
            onToggle={() => dispatch(rowToggled(t.id))}
            onSelect={onSelect}
          />
        ))}
      </tbody>
    </HTMLTable>
  );
}
