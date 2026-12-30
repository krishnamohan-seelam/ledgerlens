import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { csrfToken, redirectToLogin } from "./auth.js";

// One API slice for the whole app. Features add their endpoints with injectEndpoints.
// Same origin as the page, on purpose: Vite proxies /api and /auth to FastAPI in dev (see vite.config.js).
// Spelled out in full because the test environment's fetch rejects relative URLs.
const rawBaseQuery = fetchBaseQuery({
    baseUrl: new URL("/api/v1", window.location.origin).href,
    // The default test misses "application/problem+json", so `data` would be a string, not an object.
    isJsonContentType: (headers) => /[/+]json/.test(headers.get("content-type") ?? ""),
    prepareHeaders: (headers) => {
        const token = csrfToken();
        if (token) headers.set("X-CSRF-Token", token); // another site cannot read our cookie to do this
        return headers;
    },
});

/** @type {typeof rawBaseQuery} */
const baseQuery = async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result.error?.status === 401) redirectToLogin(); // one place for "your session ended"
    return result;
};

export const baseApi = createApi({
    reducerPath: "api",
    baseQuery,
    tagTypes: ["Txn"],
    endpoints: () => ({}),
});