import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, FormGroup, HTMLSelect, InputGroup } from "@blueprintjs/core";
import { useCreateTxnMutation } from "../api.js";
import { notify } from "@/shared/ui/toaster.js";
import { toMinor } from "@/shared/lib/money.js";
import { useState } from "react";

// The amount stays a STRING until submit: no floats anywhere near money.
const schema = z.object({
    counterparty: z.string().trim().min(2, "At least 2 characters"),
    amount: z
        .string()
        .regex(/^-?\d+(\.\d{1,2})?$/, "Use digits with up to 2 decimals, e.g. 1250.50")
        .refine((v) => Number(v) !== 0, "Must not be zero"),
    currency: z.enum(["INR", "USD", "EUR"]),
    bookedAt: z.string().min(1, "Required"),
});

// The API says amountMinor; the form calls the same field amount.
/** @type {Record<string, string>} */
const SERVER_TO_FORM_FIELD = { amountMinor: "amount" };

/**
 * FastAPI 422 looks like { data: { detail: [{ loc: ["body", "counterparty"], msg }] } }.
 * Put each message on the field it names. Returns false if nothing could be mapped.
 */
/**
 * @param {any} err
 * @param {(name: keyof typeof schema.shape, error: { type: string, message: string }) => void} setError
 */
function applyServerErrors(err, setError) {
    const detail = err?.data?.detail;
    if (!Array.isArray(detail)) return false;
    let mapped = false;
    for (const d of detail) {
        const serverField = String(d.loc?.at(-1));
        const name = SERVER_TO_FORM_FIELD[serverField] ?? serverField;
        if (name in schema.shape) {
            setError(/** @type {keyof typeof schema.shape} */(name), { type: "server", message: d.msg });
            mapped = true;
        }
    }
    return mapped;
}

/** @param {{ onDone?: () => void }} props */
export default function AdjustmentForm({ onDone }) {
    const [createTxn, { isLoading }] = useCreateTxnMutation();
    /** @type {z.infer<typeof schema>} */
    const defaultValues = { counterparty: "", amount: "", currency: "INR", bookedAt: "" };
    const { control, handleSubmit, setError, formState: { errors } } = useForm({
        resolver: zodResolver(schema),
        defaultValues,
    });

    const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());


    /** @param {z.infer<typeof schema>} values */
    const onSubmit = async (values) => {
        try {
            await createTxn({
                idempotencyKey,
                body: {
                    counterparty: values.counterparty,
                    amountMinor: toMinor(values.amount),
                    currency: values.currency,
                    bookedAt: values.bookedAt,
                },
            }).unwrap();
            setIdempotencyKey(crypto.randomUUID()); // the next save is a new adjustment
            notify({ intent: "success", message: "Adjustment saved" });
            onDone?.();
        } catch (e) {
            // Keep the same key here, so a retry can't create a second transaction.
            if (!applyServerErrors(e, setError)) notify({ intent: "danger", message: "Save failed" });
        }
    };

    // Controller adapts a controlled Blueprint input to RHF. `ref` goes to Blueprint's own ref prop.
    /**
     * @param {keyof typeof schema.shape} name
     * @param {string} label
     * @param {(f: any, ref: any, intent: "danger" | "none") => import("react").ReactNode} render
     */
    const field = (name, label, render) => (
        <Controller
            name={name}
            control={control}
            render={({ field: { ref, ...f } }) => (
                <FormGroup
                    label={label}
                    labelFor={name}
                    intent={errors[name] ? "danger" : "none"}
                    helperText={errors[name]?.message}
                >
                    {render(f, ref, errors[name] ? "danger" : "none")}
                </FormGroup>
            )}
        />
    );

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {field("counterparty", "Counterparty", (f, ref, intent) => (
                <InputGroup id="counterparty" inputRef={ref} intent={intent} {...f} />
            ))}
            {field("amount", "Amount (negative for a refund)", (f, ref, intent) => (
                <InputGroup id="amount" inputRef={ref} intent={intent} inputMode="decimal" placeholder="1250.00" {...f} />
            ))}
            {field("currency", "Currency", (f, ref) => (
                <HTMLSelect id="currency" ref={ref} options={["INR", "USD", "EUR"]} {...f} />
            ))}
            {field("bookedAt", "Booked on", (f, ref, intent) => (
                <InputGroup id="bookedAt" type="date" inputRef={ref} intent={intent} {...f} />
            ))}
            <Button type="submit" intent="primary" loading={isLoading} text="Save adjustment" />
        </form>
    );
}