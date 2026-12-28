import { useActionState, useState } from "react";
import { Button, ButtonGroup, Callout, FormGroup, TextArea } from "@blueprintjs/core";
import { describeError } from "@/shared/api/error.js";
import { useSaveNoteMutation, txnListArgs } from "../api.js";
import { useTxnFilters } from "../useTxnFilters.js";

/**
 * What the user has typed, plus the note and version they started editing from.
 * @typedef {{ text: string, baseNote: string, baseVersion: number }} Draft
 */

/**
 * `txn` changes under our feet (live updates), so the version to send is NOT simply txn.version:
 * that would overwrite a colleague's note the user has never seen.
 * @param {{ txn: { id: string, note?: string | null, version: number } }} props
 */
export default function NoteForm({ txn }) {
    const filters = useTxnFilters();
    const [saveNote, { isSuccess, isError, error, reset }] = useSaveNoteMutation();
    // null until the user types: an untouched form just follows the server.
    const [draft, setDraft] = useState(/** @type {Draft | null} */ (null));

    const serverNote = txn.note ?? "";
    // Only the note matters. A status change also bumps the version, but it can't be overwritten from here.
    const conflict = draft !== null && serverNote !== draft.baseNote && serverNote !== draft.text;

    const [, formAction, isPending] = useActionState(async () => {
        if (!draft) return null;
        const result = await saveNote({
            id: txn.id,
            note: draft.text,
            version: conflict ? draft.baseVersion : txn.version,
            listArgs: txnListArgs(filters),
        });
        // On failure keep the draft. A 412 also refetches the row, which brings up the conflict below.
        if (!result.error) setDraft(null);
        return null;
    }, null);

    /** @param {string} text */
    const type = (text) => {
        reset(); // the last "Saved." or error is about older text
        setDraft((d) => (d ? { ...d, text } : { text, baseNote: serverNote, baseVersion: txn.version }));
    };

    /** Start again from the colleague's version, keeping our text: the next save replaces theirs. */
    const keepMine = () => {
        reset();
        setDraft((d) => d && { ...d, baseNote: serverNote, baseVersion: txn.version });
    };
    const useTheirs = () => {
        reset();
        setDraft(null);
    };

    return (
        <form action={formAction}>
            <FormGroup label="Note" labelFor="note">
                <TextArea
                    id="note"
                    fill
                    rows={4}
                    readOnly={isPending}
                    value={draft?.text ?? serverNote}
                    onChange={(e) => type(e.target.value)}
                />
            </FormGroup>
            {conflict && (
                <Callout intent="warning" compact style={{ marginBottom: 8 }} title="Someone else changed this note">
                    <p style={{ whiteSpace: "pre-wrap" }}>{serverNote || <em>(they cleared it)</em>}</p>
                    <ButtonGroup>
                        <Button onClick={keepMine} text="Keep mine" />
                        <Button onClick={useTheirs} text="Use theirs" />
                    </ButtonGroup>
                </Callout>
            )}
            <Button type="submit" intent="primary" loading={isPending} disabled={!draft || conflict} text="Save note" />
            {isSuccess && <Callout intent="success" compact style={{ marginTop: 8 }}>Saved.</Callout>}
            {isError && !conflict && (
                <Callout intent="danger" compact style={{ marginTop: 8 }}>{describeError(error)}</Callout>
            )}
        </form>
    );
}
