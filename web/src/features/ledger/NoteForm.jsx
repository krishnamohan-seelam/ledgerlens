import { useActionState } from "react";
import { Button, Callout, FormGroup, TextArea } from "@blueprintjs/core";
import { API_BASE } from "../../shared/api/config.js";
import { sendJson } from "../../shared/lib/http.js";

/**
 * @param {{ txn: { id: string, note?: string }, onSaved: (id: string, note: string) => void }} props
 */
export default function NoteForm({ txn, onSaved }) {
    const [state, formAction, isPending] = useActionState(
        async (_prev, formData) => {
            const note = String(formData.get("note") ?? "");
            try {
                await sendJson(`${API_BASE}/api/v1/transactions/${txn.id}`, "PATCH", { note });
                onSaved(txn.id, note);
                return { ok: true, error: null, note };
            } catch (e) {
                // Return the typed text too: React resets uncontrolled fields after an action.
                return { ok: false, error: e instanceof Error ? e.message : "Save failed", note };
            }
        },
        { ok: null, error: null, note: undefined },
    );

    return (
        <form action={formAction}>
            <FormGroup label="Note" labelFor="note">
                <TextArea id="note" name="note" fill rows={4} defaultValue={state.note ?? txn.note ?? ""} />
            </FormGroup>
            <Button type="submit" intent="primary" loading={isPending} text="Save note" />
            {state.ok && <Callout intent="success" compact style={{ marginTop: 8 }}>Saved.</Callout>}
            {state.error && <Callout intent="danger" compact style={{ marginTop: 8 }}>{state.error}</Callout>}
        </form>
    );
}