import { z } from "zod";
export const TransactionSchema = z.object(
    {
        id: z.number().int(),
        amountMinor: z.number().int(),
        currency: z.enum(["INR", "USD", "EUR"]),
        status: z.enum(["pending", "reconciled", "void"]),
        bookedAt: z.string(),
        counterParty: z.string().nullish(),

    }
);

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