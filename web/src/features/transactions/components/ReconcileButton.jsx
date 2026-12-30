import { Button } from "@blueprintjs/core";
import { notify, StatusTag } from "@/shared/ui";
import { useHasRole } from "@/features/auth/index.js";
import { useReconcileTxnMutation, txnListArgs } from "../api.js";
import { useTxnFilters } from "../useTxnFilters.js";

/**
 * Shows the status; pending transactions get a Reconcile button.
 * The optimistic update lives in the RTK Query cache (see reconcileTxn in api.js),
 * so the table row and the drawer flip together, and roll back together.
 * @param {{ txn: { id: string, status: string, version: number } }} props
 */
export default function ReconcileButton({ txn }) {
    // Same URL filters as the list, so listArgs names the exact cache entry the table is showing.
    const filters = useTxnFilters();
    const canReconcile = useHasRole("analyst");
    const [reconcileTxn, { isLoading }] = useReconcileTxnMutation();

    // web/src/features/transactions/components/ReconcileButton.jsx
    async function click() {
        try {
            // unwrap() turns a failed mutation into a thrown error
            await reconcileTxn({ id: txn.id, version: txn.version, listArgs: txnListArgs(filters) }).unwrap();
        } catch (e) {
            // A rejected mutation still invalidates its tags, so the list is already refetching.
            const stale = /** @type {{ status?: unknown }} */ (e).status === 412;
            notify(
                stale
                    ? { intent: "warning", message: "This transaction changed since you loaded it. Showing the latest." }
                    : { intent: "danger", message: "Could not reconcile. Reverted." },
            );
        }
    }


    if (txn.status !== "pending" || !canReconcile) return <StatusTag status={txn.status} />;
    return <Button intent="primary" loading={isLoading} onClick={click} text="Reconcile" />;
}