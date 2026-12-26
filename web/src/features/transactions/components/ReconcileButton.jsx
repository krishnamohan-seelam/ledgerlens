import { Button } from "@blueprintjs/core";
import { notify, StatusTag } from "@/shared/ui";
import { useReconcileTxnMutation, txnListArgs } from "../api.js";
import { useTxnFilters } from "../useTxnFilters.js";

/**
 * Shows the status; pending transactions get a Reconcile button.
 * The optimistic update lives in the RTK Query cache (see reconcileTxn in api.js),
 * so the table row and the drawer flip together, and roll back together.
 * @param {{ txn: { id: string, status: string } }} props
 */
export default function ReconcileButton({ txn }) {
    // Same URL filters as the list, so listArgs names the exact cache entry the table is showing.
    const filters = useTxnFilters();
    const [reconcileTxn, { isLoading }] = useReconcileTxnMutation();

    async function click() {
        try {
            // unwrap() turns a failed mutation into a thrown error
            await reconcileTxn({ id: txn.id, listArgs: txnListArgs(filters) }).unwrap();
        } catch {
            notify({ intent: "danger", message: "Could not reconcile. Reverted." });
        }
    }

    if (txn.status !== "pending") return <StatusTag status={txn.status} />;
    return <Button intent="primary" loading={isLoading} onClick={click} text="Reconcile" />;
}