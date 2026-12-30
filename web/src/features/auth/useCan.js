// web/src/features/auth/useCan.js
import { useGetMeQuery } from "./api.js";

/** UX only: decides what to SHOW. FastAPI decides what is ALLOWED. */
export function useHasRole(/** @type {string} */ role) {
    const { data: me } = useGetMeQuery(undefined);
    return me?.roles.includes(role) ?? false;
}