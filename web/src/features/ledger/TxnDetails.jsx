import { useState } from "react";
import { Classes, Drawer, Tag, TextArea } from "@blueprintjs/core";
import { formatMinor } from "../../shared/lib/money.js";
import { STATUS_INTENT } from "../../shared/lib/status.js";

/**
 * Drawer with the details of one transaction. Layout renders it with
 * key={selectedId}, so switching transactions remounts it and resets draftNote.
 * @param {{
 *   txn: { id: string, counterparty: string, amountMinor: number, currency: string, status: string, bookedAt: string },
 *   dark: boolean,
 *   onClose: () => void
 * }} props
 */
export default function TxnDetails({ txn, dark, onClose }) {
  // Local on purpose: Layout never needs to know about the draft.
  const [draftNote, setDraftNote] = useState("");

  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={txn.counterparty}
      size="360px"
      // The drawer renders in a portal outside Layout's wrapper, so it needs the theme class itself.
      className={dark ? Classes.DARK : undefined}
      // Keep the table clickable so you can switch rows while the drawer is open.
      hasBackdrop={false}
      canOutsideClickClose={false}
      enforceFocus={false}
    >
      <div className={Classes.DRAWER_BODY}>
        <div className={Classes.DIALOG_BODY}>
          <p>
            <strong>Amount:</strong> {formatMinor(txn.amountMinor, txn.currency)}
          </p>
          <p>
            <strong>Status:</strong>{" "}
            <Tag minimal intent={STATUS_INTENT[txn.status]}>
              {txn.status}
            </Tag>
          </p>
          <p>
            <strong>Booked:</strong> {txn.bookedAt}
          </p>
          <p>
            <strong>Id:</strong> {txn.id}
          </p>
          <TextArea
            fill
            placeholder="Draft note…"
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
          />
        </div>
      </div>
    </Drawer>
  );
}
