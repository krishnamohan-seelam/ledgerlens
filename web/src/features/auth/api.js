// web/src/features/auth/api.js
import { baseApi } from "@/shared/api/baseApi.js";

/** /auth lives outside /api/v1; an absolute URL makes fetchBaseQuery ignore its baseUrl. */
const authUrl = (/** @type {string} */ path) => new URL(`/auth${path}`, window.location.origin).href;

/** @typedef {{ name: string, email: string, roles: string[] }} Me */

export const authApi = baseApi.injectEndpoints({
    endpoints: (b) => ({
        getMe: b.query({
            /** @returns {string} */
            query: () => authUrl("/me"),
            transformResponse: (/** @type {Me} */ me) => me,
        }),
        logout: b.mutation({
            query: () => ({ url: authUrl("/logout"), method: "POST" }),
            transformResponse: (/** @type {{ logoutUrl: string }} */ res) => res,
        }),
    }),
});

export const { useGetMeQuery, useLogoutMutation } = authApi;