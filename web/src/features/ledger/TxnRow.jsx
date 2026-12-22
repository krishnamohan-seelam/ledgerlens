import { Tag } from "@blueprintjs/core";
import { formatMinor } from "../../shared/lib/money.js";
import { STATUS_INTENT } from "../../shared/lib/status.js";

/**
 * One table row for a single transaction.
 * @param {{
 *   t: import("../../shared/api/schema.js").Transaction,
 *   selected: boolean,
 *   onSelect: (id: string) => void
 * }} props
 */
export default function TxnRow({ t, selected, onSelect }) {
  return (
    <tr className={selected ? "txn-row-selected" : undefined} onClick={() => onSelect(t.id)}>
      <td>{t.bookedAt}</td>
      <td>{t.counterparty}</td>
      <td>
        <Tag minimal intent={STATUS_INTENT[t.status]}>
          {t.status}
        </Tag>
      </td>
      <td style={{ textAlign: "right" }}>{formatMinor(t.amountMinor, t.currency)}</td>
    </tr>
  );
}
