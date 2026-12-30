import { http, HttpResponse } from "msw";
import { TXNS } from "./fixtures.js";

// A tiny in-memory "database", so a change made by POST is still there on the next GET.
let db = structuredClone(TXNS);
export const resetDb = () => { db = structuredClone(TXNS); };

// Like the real API: a stale If-Match is a 412, and no header means no check.
/** @param {Request} request @param {{ version: number }} txn */
const isStale = (request, txn) => {
    const ifMatch = request.headers.get("if-match");
    return ifMatch !== null && ifMatch !== `"${txn.version}"`;
};
const staleResponse = () =>
    new HttpResponse(JSON.stringify({ status: 412, detail: "Transaction changed since you loaded it" }), {
        status: 412,
        headers: { "Content-Type": "application/problem+json" },
    });

export const handlers = [
    // Signed in as an analyst unless a test says otherwise.
    http.get("*/auth/me", () =>
        HttpResponse.json({ name: "John Doe", email: "johndoe@example.com", roles: ["analyst"] })),
    http.get("*/api/v1/transactions", ({ request }) => {
        const status = new URL(request.url).searchParams.get("status");
        const items = db.filter((t) => !status || t.status === status);
        return HttpResponse.json({ items, nextCursor: null });
    }),
    http.post("*/api/v1/transactions/:id/reconcile", ({ params, request }) => {
        const txn = db.find((t) => t.id === params.id);
        if (!txn) return new HttpResponse(null, { status: 404 });
        if (isStale(request, txn)) return staleResponse();
        txn.status = "reconciled";
        txn.version += 1;
        return HttpResponse.json(txn);
    }),
    http.patch("*/api/v1/transactions/:id", async ({ params, request }) => {
        const txn = db.find((t) => t.id === params.id);
        if (!txn) return new HttpResponse(null, { status: 404 });
        if (isStale(request, txn)) return staleResponse();
        const { note } = /** @type {{ note: string }} */ (await request.json());
        Object.assign(txn, { note }); // the fixtures have no note field to type against
        txn.version += 1;
        return HttpResponse.json(txn);
    }),
];