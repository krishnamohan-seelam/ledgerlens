import { Classes, Drawer } from "@blueprintjs/core";
import { formatMinor } from "../../shared/lib/money.js";
import ReconcileButton from "./ReconcileButton.jsx"
import NoteForm from "./NoteForm.jsx";
/**
 * Drawer with the details of one transaction. Layout renders it with
 * key={selectedId}, so switching transactions remounts it and resets draftNote.
 * @param {{
 *   txn: import("../../shared/api/schema.js").Transaction,
 *   dark: boolean,
 *   onClose: () => void,
 *   onReconcile: (id: string) => Promise<void>,
 *   onNoteSaved: (id: string, note: string) => void
 * }} props
 */
export default function TxnDetails({ txn, dark, onClose, onReconcile, onNoteSaved }) {
  // Local on purpose: Layout never needs to know about the draft.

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
            <ReconcileButton txn={txn} reconcile={onReconcile} />
          </p>
          <p>
            <strong>Booked:</strong> {txn.bookedAt}
          </p>
          <p>
            <strong>Id:</strong> {txn.id}
          </p>
          <NoteForm txn={txn} onSaved={onNoteSaved} />
        </div>
      </div>
    </Drawer>
  );
}
