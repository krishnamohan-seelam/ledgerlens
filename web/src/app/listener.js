import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import {
    densityToggled, statusFilterChanged, dateRangeChanged,
} from '../features/transactions/uiSlice'

export const PREFS_KEY = 'll-prefs'

// "When X happens, also do Y": persist view preferences. Row selection is deliberately not saved.
export const listener = createListenerMiddleware()

listener.startListening({
    matcher: isAnyOf(densityToggled, statusFilterChanged, dateRangeChanged),
    effect: (_action, api) => {
        const { density, statusFilter, dateFrom, dateTo } = api.getState().txnUi
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify({ density, statusFilter, dateFrom, dateTo }))
        } catch { /* storage full or blocked: preferences just won't persist */ }
    },
})

/** Read saved prefs back; returns {} on any failure so the app always starts. */
export function loadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}')
        const out = {}
        if (p.density === 'compact' || p.density === 'regular') out.density = p.density
        if (['all', 'pending', 'reconciled', 'void'].includes(p.statusFilter)) out.statusFilter = p.statusFilter
        if (typeof p.dateFrom === 'string') out.dateFrom = p.dateFrom
        if (typeof p.dateTo === 'string') out.dateTo = p.dateTo
        return out
    } catch {
        return {}
    }
}
