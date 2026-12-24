import { Button, Tag } from "@blueprintjs/core";
import { useSelector } from "react-redux";
import { notify } from "../../shared/ui/toaster.js";
import { STATUS_INTENT } from "../../shared/lib/status.js";
import { useReconcileTxnMutation, txnListArgs } from "../transactions/api.js";
import { selectStatusFilter } from "../transactions/uiSlice.js";

/**
 * Shows the status; pending transactions get a Reconcile button.
 * The optimistic update lives in the RTK Query cache (see reconcileTxn in api.js),
 * so the table row and the drawer flip together, and roll back together.
 * @param {{ txn: { id: string, status: string } }} props
 */
export default function ReconcileButton({ txn }) {
    const statusFilter = useSelector(selectStatusFilter);
    const [reconcileTxn, { isLoading }] = useReconcileTxnMutation();

    async function click() {
        try {
            // unwrap() turns a failed mutation into a thrown error
            await reconcileTxn({ id: txn.id, listArgs: txnListArgs(statusFilter) }).unwrap();
        } catch {
            notify({ intent: "danger", message: "Could not reconcile. Reverted." });
        }
    }

    if (txn.status !== "pending") {
        return (
            <Tag minimal intent={STATUS_INTENT[txn.status]}>
                {txn.status}
            </Tag>
        );
    }
    return <Button intent="primary" loading={isLoading} onClick={click} text="Reconcile" />;
}   