import { useOptimistic, useTransition } from "react";
import { Button, Tag } from "@blueprintjs/core";
import { notify } from "../../shared/ui/toaster.js";
import { STATUS_INTENT } from "../../shared/lib/status.js";

/**
 * Shows the status; pending transactions get a Reconcile button that updates optimistically.
 * @param {{
 *   txn: { id: string, status: string },
 *   reconcile: (id: string) => Promise<void>
 * }} props
 */
export default function ReconcileButton({ txn, reconcile }) {
    // First arg = real value; React throws the optimistic one away when the transition ends.
    const [status, setOptimisticStatus] = useOptimistic(txn.status, (_current, next) => next);
    const [isPending, startTransition] = useTransition();

    const click = () =>
        startTransition(async () => {
            setOptimisticStatus("reconciled");           // instant UI
            try {
                await reconcile(txn.id);                   // real work (800 ms, may throw)
            } catch {
                notify({ intent: "danger", message: "Could not reconcile. Reverted." });
            }
        });

    if (status !== "pending") {
        return (
            <Tag minimal intent={STATUS_INTENT[status]}>
                {status}
            </Tag>
        );
    }
    return <Button intent="primary" loading={isPending} onClick={click} text="Reconcile" />;
}