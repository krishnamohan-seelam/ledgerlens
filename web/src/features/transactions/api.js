import { baseApi } from "../../shared/api/baseApi.js";
import { PageSchema, TransactionSchema } from "../../shared/api/schema.js";
import { subscribeTxnEvents } from "../../shared/api/events.js";
const TxnPage = PageSchema(TransactionSchema);

/**
 * The one place that decides what a list request looks like.
 * @param {string} status "all" | "pending" | "reconciled" | "void"
 */
/** Rows per page. Small on purpose, so the cursor (and the URL that holds it) has something to do. */
export const PAGE_SIZE = 10;
/**
 * The one place that decides what a list request looks like. The list query and the optimistic
 * update in reconcileTxn must use the SAME args, or the patch lands in a cache entry nobody reads.
 * @param {{ status: string, cursor?: string }} filters  what useTxnFilters() returns
 */
export const txnListArgs = ({ status, cursor }) => ({ status, cursor, limit: PAGE_SIZE });

export const txnsApi = baseApi.injectEndpoints({
    endpoints: (b) => ({
        getTxns: b.query({
            /** @param {{ status?: string, cursor?: string, limit?: number }} args */
            query: ({ status = "all", cursor, limit }) => ({
                url: "/transactions",
                // undefined params are dropped, so "all" sends no ?status= at all
                params: { status: status === "all" ? undefined : status, cursor, limit },
            }),
            // Validate at the edge, like getParsed did. A bad shape becomes an error state, not a crash.
            transformResponse: (/** @type {unknown} */ raw) => TxnPage.parse(raw),
            providesTags: (res) => [
                { type: /** @type {const} */ ("Txn"), id: "LIST" },
                ...(res?.items ?? []).map((t) => ({ type: /** @type {const} */ ("Txn"), id: t.id })),
            ],
            async onCacheEntryAdded(_args, { dispatch, updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
                const refetchList = () => dispatch(baseApi.util.invalidateTags([{ type: "Txn", id: "LIST" }]));
                let unsubscribe = () => {};
                try {
                    await cacheDataLoaded; // there is nothing to patch before the first GET
                    unsubscribe = subscribeTxnEvents({
                        onTxn(txn) {
                            let found = false;
                            updateCachedData((draft) => {
                                const i = draft.items.findIndex((t) => t.id === txn.id);
                                if (i === -1) return;
                                draft.items[i] = txn;
                                found = true;
                            });
                            // A row we don't hold: the server decides which page it belongs on.
                            if (!found) refetchList();
                        },
                        onReconnect: refetchList,
                    });
                } catch {
                    /* the entry was removed before the first load finished */
                }
                await cacheEntryRemoved; // by default 60 s after the last subscriber leaves
                unsubscribe();
            },
        }),

        reconcileTxn: b.mutation({
            /**  @param {{ id: string, version: number, listArgs: ReturnType<typeof txnListArgs> }} arg */
            query: ({ id, version }) => ({
                url: `/transactions/${id}/reconcile`,
                method: "POST",
                headers: { "If-Match": `"${version}"` }, // "only if it is still the one I saw"
            }),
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
            /** @param {{ body: { counterparty: string, amountMinor: number, currency: string, bookedAt: string }, idempotencyKey: string }} arg */
            query: ({ body, idempotencyKey }) => ({
                url: "/transactions",
                method: "POST",
                body,
                headers: { "Idempotency-Key": idempotencyKey },
            }),
            invalidatesTags: [{ type: "Txn", id: "LIST" }],
        }),

        saveNote: b.mutation({
            /** @param {{ id: string, note: string, version: number, listArgs: ReturnType<typeof txnListArgs> }} arg */
            query: ({ id, note, version }) => ({
                url: `/transactions/${id}`,
                method: "PATCH",
                body: { note },
                headers: { "If-Match": `"${version}"` },
            }),
            invalidatesTags: (_r, _e, { id }) => [{ type: "Txn", id }],
            async onQueryStarted({ id, listArgs }, { dispatch, queryFulfilled }) {
                try {
                    // Put the saved row in the cache now, so the form doesn't show the old note until the refetch.
                    const { data } = await queryFulfilled;
                    dispatch(
                        txnsApi.util.updateQueryData("getTxns", listArgs, (draft) => {
                            const i = draft.items.findIndex((t) => t.id === id);
                            if (i !== -1) draft.items[i] = TransactionSchema.parse(data);
                        }),
                    );
                } catch {
                    /* the component shows the error */
                }
            },
        }),
    }),
});

export const {
    useGetTxnsQuery,
    useReconcileTxnMutation,
    useCreateTxnMutation,
    useSaveNoteMutation,
} = txnsApi;