import { z } from "zod";
export const TransactionSchema = z.object(
    {
        id: z.string(),
        amountMinor: z.number().int(),
        currency: z.enum(["INR", "USD", "EUR"]),
        status: z.enum(["pending", "reconciled", "void"]),
        bookedAt: z.string(),
        counterparty: z.string().nullish(),
        note: z.string().nullish(),
    }
);

/**
 * @template {z.ZodTypeAny} T
 * @param {T} item
 */
export const PageSchema = (item) => z.object({
    items: z.array(item), nextCursor: z.string().nullable()
});

/** @typedef {z.infer<typeof TransactionSchema>} Transaction */

export const AccountSchema = z.object({
    id: z.number().int(),
    name: z.string(),
    currency: z.enum(["INR", "USD", "EUR"]),
    balanceMinor: z.number().int(),
});

/** @typedef {z.infer<typeof AccountSchema>} Account */