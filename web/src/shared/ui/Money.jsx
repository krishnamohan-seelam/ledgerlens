import { formatMinor } from "../lib/money.js";

/**
 * An amount in minor units (paise/cents), formatted the same way everywhere.
 * Tabular digits so amounts line up in columns.
 * @param {{ minor: number, currency?: string }} props
 */
export function Money({ minor, currency = "INR" }) {
    return (
        <span className="money" style={{ fontVariantNumeric: "tabular-nums" }}>
            {formatMinor(minor, currency)}
        </span>
    );
}