import { Card } from "@blueprintjs/core";
import { sumMinor } from "@/shared/lib/money.js";
import { Money } from "@/shared/ui";

/**
 * Totals per currency for the rows on this page (amounts in different currencies are never added together).
 * Derived during render, never stored in state.
 * @param {{ rows: Array<{ amountMinor: number, currency: string }> }} props
 */
export default function TotalsCard({ rows }) {
  const currencies = [...new Set(rows.map((r) => r.currency))].sort();

  return (
    <Card>
      <div>{rows.length} rows on this page</div>
      {currencies.map((currency) => (
        <div key={currency}>
          {currency}:{" "}
          <strong>
            <Money minor={sumMinor(rows.filter((r) => r.currency === currency))} currency={currency} />
          </strong>
        </div>
      ))}
    </Card>
  );
}
