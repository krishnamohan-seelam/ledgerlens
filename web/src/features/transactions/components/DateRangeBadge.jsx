import { useSelector } from 'react-redux'
import { Tag } from '@blueprintjs/core'
import { selectDateFrom, selectDateTo, selectDensity } from "../uiSlice.js";

// Lives in the navbar, far away from the controls; both read the same Redux state.
// Renamed from AccountBadge: it shows the date range and density, not an account.
export default function DateRangeBadge() {
    const from = useSelector(selectDateFrom)
    const to = useSelector(selectDateTo)
    const density = useSelector(selectDensity)
    const range = from || to ? `${from ?? '…'} → ${to ?? '…'}` : 'all dates'
    return (
        <Tag minimal round icon="calendar">
            Viewing: <strong>{range}</strong> ({density} rows)
        </Tag>
    )
}
