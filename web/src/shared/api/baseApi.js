import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// One API slice for the whole app. Features add their endpoints with injectEndpoints.
// "/api/v1" is relative on purpose: Vite proxies it to FastAPI in dev (see vite.config.js).
export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({ baseUrl: "/api/v1" }),
    tagTypes: ["Txn"],
    endpoints: () => ({}),
});