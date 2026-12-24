import { Classes, HTMLTable } from "@blueprintjs/core";
import { useSelector } from "react-redux";
import { selectDensity } from "../transactions/uiSlice.js";

const COLUMNS = ["Date", "Counterparty", "Status", "Amount"];

/**
 * Placeholder rows with the same columns and density as the real table,
 * so nothing jumps when the data arrives.
 * @param {{ rows?: number }} props
 */
export default function TransactionTableSkeleton({ rows = 8 }) {
    const density = useSelector(selectDensity);
    return (
        <HTMLTable
            striped
            compact={density === "compact"}
            style={{ width: "100%" }}
            aria-busy="true"
            aria-label="Loading transactions"
        >
            <thead>
                <tr>
                    <th style={{ width: 32 }} />
                    {COLUMNS.map((c) => (
                        <th key={c} style={c === "Amount" ? { textAlign: "right" } : undefined}>{c}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {Array.from({ length: rows }, (_, i) => (
                    <tr key={i}>
                        <td />
                        {COLUMNS.map((c) => (
                            <td key={c}>
                                <span className={Classes.SKELETON}>{c === "Counterparty" ? "Loading counterparty" : "Loading"}</span>
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </HTMLTable>
    );
}