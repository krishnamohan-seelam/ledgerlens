// web/src/shared/api/auth.js  -  the two browser-side facts about sign-in. No tokens here.

/** The CSRF cookie is readable on purpose. The session cookie is HttpOnly, so it never shows up here. */
export function csrfToken() {
    return document.cookie.split("; ").find((c) => c.startsWith("csrf="))?.slice("csrf=".length);
}

let leaving = false; // ten parallel requests can all get a 401; navigate once

export function redirectToLogin() {
    if (leaving) return;
    leaving = true;
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.assign(`/auth/login?next=${next}`); // a full navigation, not fetch()
}
