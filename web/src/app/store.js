import { configureStore } from '@reduxjs/toolkit'
import { baseApi } from '../shared/api/baseApi'
import { txnUiReducer, defaultTxnUi } from '../features/transactions/uiSlice'
import { listener, loadPrefs } from './listener'

export const store = configureStore({
    reducer: {
        [baseApi.reducerPath]: baseApi.reducer, // key `api`: the RTK Query cache
        txnUi: txnUiReducer, // key `txnUi` becomes state.txnUi
    },
    preloadedState: {
        txnUi: { ...defaultTxnUi, ...loadPrefs() },
    },
    middleware: getDefault =>
        getDefault().prepend(listener.middleware).concat(baseApi.middleware),
})
