type Currency = "INR" | "USD" | "EUR"

interface Transaction {
    id: number;
    amountMinor: number;
    currency: Currency;
    bookedAt: string;
    readonly accountId: string;
    tags: string[];
}

interface Account {
    id: string;
    name: string;
    balanceMinor: number;
    currency: Currency;
}

type ApiResult<T> =
    | { status: "ok"; data: T }
    | { status: "error"; error: string; retryable: boolean }
    | { status: "loading" };

const t: Transaction = { id: 1, amountMinor: 12500, currency: "INR", bookedAt: "2026-12-18", accountId: "ACC-1", tags: [] };

function total(txns: Transaction[]): number {
    return txns.reduce((s, x) => s + x.amountMinor, 0)
}

function render(r: ApiResult<Transaction[]>) {
    switch (r.status) {
        case "ok": return `${r.data.length} rows`;
        case "error": return r.retryable ? "Retry…" : r.error;
        case "loading": return "Loading…";
        default: {
            const _never: never = r;
            return _never
        }

    }

}

function groupBy<T, K extends string>(items: T[], key: (t: T) => K): Record<K, T[]> {
    const grouped = {} as Record<K, T[]>;
    for (const item of items) {
        const k = key(item);
        (grouped[k] ??= []).push(item);
    }
    return grouped;
}

// Executable example
const account: Account = {
    id: "ACC-1",
    name: "Primary Checking",
    balanceMinor: 500000,
    currency: "INR",
};

const transactions: Transaction[] = [
    t,
    {
        id: 2,
        amountMinor: 37500,
        currency: "INR",
        bookedAt: "2026-12-19",
        accountId: account.id,
        tags: ["groceries", "essentials"],
    },
];

const results: ApiResult<Transaction[]>[] = [
    { status: "loading" },
    { status: "ok", data: transactions },
    { status: "error", error: "Network timeout", retryable: true },
    { status: "error", error: "Unauthorized", retryable: false },
];

console.log("Account:", `${account.name} (${account.id}) - ${account.balanceMinor} ${account.currency}`);
console.log("Total minor units:", total(transactions));
for (const result of results) {
    console.log(`[${result.status}]`, render(result));
}

const byDate = groupBy(transactions, (tx) => tx.bookedAt);
console.log("Grouped by date:", byDate);
