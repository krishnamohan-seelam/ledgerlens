import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '@/shared/api/baseApi.js'
import { txnUiReducer, defaultTxnUi, txnPrefsListener, loadTxnPrefs } from '@/features/transactions/index.js'
import { themeReducer } from './themeSlice.js'

export function makeStore() {
    return configureStore({
        reducer: {
            [baseApi.reducerPath]: baseApi.reducer, // key `api`: the RTK Query cache
            txnUi: txnUiReducer, // key `txnUi` becomes state.txnUi
            theme: themeReducer,
        },
        preloadedState: {
            txnUi: { ...defaultTxnUi, ...loadTxnPrefs() },
        },
        middleware: getDefault =>
            getDefault().prepend(txnPrefsListener.middleware).concat(baseApi.middleware),
    })
}
export const store = makeStore()   // the app keeps using thi