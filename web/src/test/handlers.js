import { http, HttpResponse } from "msw";
import { TXNS } from "./fixtures.js";

// A tiny in-memory "database", so a change made by POST is still there on the next GET.
let db = structuredClone(TXNS);
export const resetDb = () => { db = structuredClone(TXNS); };

export const handlers = [
    http.get("*/api/v1/transactions", ({ request }) => {
        const status = new URL(request.url).searchParams.get("status");
        const items = db.filter((t) => !status || t.status === status);
        return HttpResponse.json({ items, nextCursor: null });
    }),
    http.post("*/api/v1/transactions/:id/reconcile", ({ params }) => {
        const txn = db.find((t) => t.id === params.id);
        if (!txn) return new HttpResponse(null, { status: 404 });
        txn.status = "reconciled";
        return HttpResponse.json(txn);
    }),
];