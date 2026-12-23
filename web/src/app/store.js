import { configureStore } from '@reduxjs/toolkit'
import { txnUiReducer, defaultTxnUi } from '../features/transactions/uiSlice'
import { listener, loadPrefs } from './listener'

export const store = configureStore({
    reducer: {
        txnUi: txnUiReducer, // key `txnUi` becomes state.txnUi
    },
    preloadedState: {
        txnUi: { ...defaultTxnUi, ...loadPrefs() },
    },
    middleware: getDefault => getDefault().prepend(listener.middleware),
})
