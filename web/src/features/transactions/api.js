import { baseApi } from "../../shared/api/baseApi.js";
import { PageSchema, TransactionSchema } from "../../shared/api/schema.js";

const TxnPage = PageSchema(TransactionSchema);

/**
 * The one place that decides what a list request looks like.
 * @param {string} status "all" | "pending" | "reconciled" | "void"
 */
export const txnListArgs = (status) => ({ status });

export const txnsApi = baseApi.injectEndpoints({
    endpoints: (b) => ({
        getTxns: b.query({
            /** @param {{ status?: string, cursor?: string }} args */
            query: ({ status = "all", cursor }) => ({
                url: "/transactions",
                // undefined params are dropped, so "all" sends no ?status= at all
                params: { status: status === "all" ? undefined : status, cursor },
            }),
            // Validate at the edge, like getParsed did. A bad shape becomes an error state, not a crash.
            transformResponse: (/** @type {unknown} */ raw) => TxnPage.parse(raw),
            providesTags: (res) => [
                { type: /** @type {const} */ ("Txn"), id: "LIST" },
                ...(res?.items ?? []).map((t) => ({ type: /** @type {const} */ ("Txn"), id: t.id })),
            ],
        }),

        reconcileTxn: b.mutation({
            /** @param {{ id: string, listArgs: { status: string } }} arg */
            query: ({ id }) => ({ url: `/transactions/${id}/reconcile`, method: "POST" }),
            invalidatesTags: (_r, _e, { id }) => [{ type: "Txn", id }],
            async onQueryStarted({ id, listArgs }, { dispatch, queryFulfilled }) {
                // Optimistic: patch the cached list now (Immer draft), undo if the server says no.
                const patch = dispatch(
                    txnsApi.util.updateQueryData("getTxns", listArgs, (draft) => {
                        const t = draft.items.find((x) => x.id === id);
                        if (t) t.status = "reconciled";
                    }),
                );
                try {
                    await queryFulfilled;
                } catch {
                    patch.undo();
                }
            },
        }),

        createTxn: b.mutation({
            /** @param {{ counterparty: string, amountMinor: number, currency: string, bookedAt: string }} body */
            query: (body) => ({ url: "/transactions", method: "POST", body }),
            invalidatesTags: [{ type: "Txn", id: "LIST" }],
        }),

        saveNote: b.mutation({
            /** @param {{ id: string, note: string }} arg */
            query: ({ id, note }) => ({ url: `/transactions/${id}`, method: "PATCH", body: { note } }),
            invalidatesTags: (_r, _e, { id }) => [{ type: "Txn", id }],
        }),
    }),
});

export const {
    useGetTxnsQuery,
    useReconcileTxnMutation,
    useCreateTxnMutation,
    useSaveNoteMutation,
} = txnsApi;