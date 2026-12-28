import { z } from "zod";
/**
 * Compile-time drift check: `npm run typecheck` fails if the API's Transaction stops fitting Zod's.
 * @typedef {import("./openapi").components["schemas"]["Transaction"]} ApiTransaction
 */
/** @template {true} T @typedef {T} Assert */
/** @typedef {Assert<ApiTransaction extends Transaction ? true : false>} TransactionMatchesApi */

export const TransactionSchema = z.object(
    {
        id: z.string(),
        amountMinor: z.number().int(),
        currency: z.enum(["INR", "USD", "EUR"]),
        status: z.enum(["pending", "reconciled", "void"]),
        bookedAt: z.string(),
        counterparty: z.string().nullish(),
        note: z.string().nullish(),
        version: z.number().int(),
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