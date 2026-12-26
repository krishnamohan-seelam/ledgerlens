import { useActionState } from "react";
import { Button, Callout, FormGroup, TextArea } from "@blueprintjs/core";
import { describeError } from "@/shared/api/error.js";
import { useSaveNoteMutation } from "../api.js";

/** @typedef {{ ok: boolean | null, error: string | null, note: string | undefined }} NoteFormState */

/** @type {NoteFormState} */
const INITIAL = { ok: null, error: null, note: undefined };

/**
 * @param {{ txn: { id: string, note?: string | null } }} props
 */
export default function NoteForm({ txn }) {
    const [saveNote] = useSaveNoteMutation();
    const [state, formAction, isPending] = useActionState(
        /**
         * @param {NoteFormState} _prev
         * @param {FormData} formData
         * @returns {Promise<NoteFormState>}
         */
        async (_prev, formData) => {
            const note = String(formData.get("note") ?? "");
            try {
                // The mutation invalidates this transaction's tag, so the list refetches by itself.
                await saveNote({ id: txn.id, note }).unwrap();
                return { ok: true, error: null, note };
            } catch (e) {
                // Return the typed text too: React resets uncontrolled fields after an action.
                return { ok: false, error: describeError(e), note };
            }
        },
        INITIAL,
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