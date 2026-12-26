import { Classes, Drawer } from "@blueprintjs/core";
import { Money } from "@/shared/ui";
import ReconcileButton from "./ReconcileButton.jsx";
import NoteForm from "./NoteForm.jsx";

/**
 * Drawer with the details of one transaction. TxnDetailRoute renders it with key={txn.id},
 * so switching transactions remounts it and resets the note form.
 * No `dark` prop any more: Classes.DARK is on <body>, and the drawer's portal lives inside <body>.
 * @param {{
 *   txn: import("@/shared/api/schema.js").Transaction,
 *   onClose: () => void,
 * }} props
 */
export default function TxnDetails({ txn, onClose }) {
  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={txn.counterparty}
      size="360px"
      // Keep the table clickable so you can switch rows while the drawer is open.
      hasBackdrop={false}
      canOutsideClickClose={false}
      enforceFocus={false}
    >
      <div className={Classes.DRAWER_BODY}>
        <div className={Classes.DIALOG_BODY}>
          <p>
            <strong>Amount:</strong> <Money minor={txn.amountMinor} currency={txn.currency} />
          </p>
          <p>
            <strong>Status:</strong> <ReconcileButton txn={txn} />
          </p>
          <p>
            <strong>Booked:</strong> {txn.bookedAt}
          </p>
          <p>
            <strong>Id:</strong> {txn.id}
          </p>
          <NoteForm txn={txn} />
        </div>
      </div>
    </Drawer>
  );
}