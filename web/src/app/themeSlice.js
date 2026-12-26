import { createSlice } from "@reduxjs/toolkit";

// App-wide UI choice, so it lives with the app shell rather than inside a feature.
const THEME_KEY = "ll-theme";

/** @returns {boolean} */
function loadDark() {
    try {
        return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
        return false;
    }
}

const themeSlice = createSlice({
    name: "theme",
    initialState: { dark: loadDark() },
    reducers: {
        darkToggled(state) {
            state.dark = !state.dark;
        },
    },
});

export const { darkToggled } = themeSlice.actions;
/** @param {{ theme: { dark: boolean } }} state */
export const selectDark = (state) => state.theme.dark;
export const themeReducer = themeSlice.reducer;

/** Called by AppLayout whenever the choice changes. */
/** @param {boolean} dark */
export function saveDark(dark) {
    try {
        localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch { /* not persisted, still works for this session */ }
}