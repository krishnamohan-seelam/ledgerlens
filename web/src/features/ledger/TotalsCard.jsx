import { Card } from "@blueprintjs/core";
import { formatMinor, sumMinor } from "../../shared/lib/money.js";

/**
 * Totals per currency (amounts in different currencies are never added together).
 * Derived during render, never stored in state.
 * @param {{ rows: Array<{ amountMinor: number, currency: string }> }} props
 */
export default function TotalsCard({ rows }) {
  const currencies = [...new Set(rows.map((r) => r.currency))].sort();

  return (
    <Card>
      <div>{rows.length} rows</div>
      {currencies.map((currency) => (
        <div key={currency}>
          {currency}:{" "}
          <strong>
            {formatMinor(sumMinor(rows.filter((r) => r.currency === currency)), currency)}
          </strong>
        </div>
      ))}
    </Card>
  );
}
