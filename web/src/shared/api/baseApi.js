import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// One API slice for the whole app. Features add their endpoints with injectEndpoints.
// Same origin as the page, on purpose: Vite proxies /api to FastAPI in dev (see vite.config.js).
// Spelled out in full because the test environment's fetch rejects relative URLs.
export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: new URL("/api/v1", window.location.origin).href,
        // The default test misses "application/problem+json", so `data` would be a string, not an object.
        isJsonContentType: (headers) => /[/+]json/.test(headers.get("content-type") ?? ""),
    }),
    tagTypes: ["Txn"],
    endpoints: () => ({}),
});