import { useState } from "react";
import { Button, Dialog, Classes, NonIdealState, ProgressBar } from "@blueprintjs/core";
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { describeError } from "@/shared/api/error.js";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue.js";
import { PageHeader } from "@/shared/ui";
import { useGetTxnsQuery, txnListArgs } from "./api.js";
import { useTxnFilters } from "./useTxnFilters.js";
import { selectDateFrom, selectDateTo } from "./uiSlice.js";
import AdjustmentForm from "./components/AdjustmentForm.jsx";
import FilterBar from "./components/FilterBar.jsx";
import Pager from "./components/Pager.jsx";
import TotalsCard from "./components/TotalsCard.jsx";
import TransactionControls from "./components/TransactionControls.jsx";
import TransactionTable from "./components/TransactionTable.jsx";
import TransactionTableSkeleton from "./components/TransactionTableSkeleton.jsx";
import TxnDetails from "./components/TxnDetails.jsx";

// Route components for this feature. The router imports this file lazily, so everything it pulls in
// lands in its own JavaScript chunk. Do NOT re-export these from index.js: index.js is imported eagerly
// by app/store.js, and re-exporting would drag this whole page into the main bundle.

/** @type {import("@/shared/api/schema.js").Transaction[]} */
const NO_ROWS = [];

/** /transactions: the list. Its child route (/transactions/:txnId) renders the drawer into <Outlet />. */
export function TransactionsPage() {
    // `query` stays local on purpose: it changes on every keystroke and is throwaway.
    const [query, setQuery] = useState("");
    const [adjustOpen, setAdjustOpen] = useState(false);
    // Shareable state comes from the URL, personal preferences from Redux.
    const filters = useTxnFilters();
    const dateFrom = useSelector(selectDateFrom);
    const dateTo = useSelector(selectDateTo);
    // The open transaction is part of the URL too. The parent route can read the child's :txnId.
    const { txnId } = useParams();
    const navigate = useNavigate();
    const { search } = useLocation();

    const { data, isLoading, isFetching, isError, error, refetch } = useGetTxnsQuery(txnListArgs(filters));
    const txns = data?.items ?? NO_ROWS;

    const needle = useDebouncedValue(query.trim(), 500).toLowerCase();
    const rows = txns.filter(
        (t) =>
            // `data` still holds the previous filter's rows while the new ones load, so keep this check.
            (filters.status === "all" || t.status === filters.status) &&
            (!dateFrom || t.bookedAt >= dateFrom) && // ISO dates compare correctly as strings
            (!dateTo || t.bookedAt <= dateTo) &&
            (t.counterparty ?? "").toLowerCase().includes(needle),
    );

    // Opening a row is navigation. Keep `search` so the filters and page survive.
    /** @param {string} id */
    const open = (id) => navigate({ pathname: `/transactions/${id}`, search });

    let content;
    if (isLoading) {
        content = <TransactionTableSkeleton rows={8} />;
    } else if (isError) {
        content = (
            <NonIdealState
                icon="error"
                title="Couldn't load transactions"
                description={describeError(error)}
                action={<Button icon="refresh" onClick={() => refetch()} text="Try again" />}
            />
        );
    } else {
        content = <TransactionTable rows={rows} selectedId={txnId ?? null} onSelect={open} />;
    }

    return (
        <>
            <PageHeader
                title="Transactions"
                actions={<Button icon="add" intent="primary" text="New adjustment" onClick={() => setAdjustOpen(true)} />}
            />
            <TransactionControls />
            <FilterBar query={query} onQueryChange={setQuery} />
            {/* Reserved height, so the table doesn't jump when a background refetch starts */}
            <div style={{ height: 4 }}>{isFetching && !isLoading && <ProgressBar intent="primary" />}</div>
            {content}
            {!isLoading && !isError && (
                <>
                    <TotalsCard rows={rows} />
                    <Pager nextCursor={data?.nextCursor} />
                </>
            )}
            <Outlet />
            <Dialog isOpen={adjustOpen} onClose={() => setAdjustOpen(false)} title="New adjustment">
                <div className={Classes.DIALOG_BODY}>
                    <AdjustmentForm onDone={() => setAdjustOpen(false)} />
                </div>
            </Dialog>
        </>
    );
}

/**
 * /transactions/:txnId: the drawer. It reads the same cache entry as the list (same args, so
 * RTK Query shares one request), and finds the row there.
 */
export function TxnDetailRoute() {
    const { txnId } = useParams();
    const filters = useTxnFilters();
    const navigate = useNavigate();
    const { search } = useLocation();
    const { data, isLoading } = useGetTxnsQuery(txnListArgs(filters));

    if (isLoading) return null;
    const txn = data?.items.find((t) => t.id === txnId);
    // Not in the current list (filtered out after reconcile, other page, bad id): go back to the list.
    if (!txn) return <Navigate to={{ pathname: "/transactions", search }} replace />;

    return (
        <TxnDetails
            key={txn.id}
            txn={txn}
            onClose={() => navigate({ pathname: "/transactions", search })}
        />
    );
}