import { useSelector } from 'react-redux'
import { Tag } from '@blueprintjs/core'
import { selectDateFrom, selectDateTo, selectDensity } from './uiSlice'

// Lives in the navbar, far away from the controls; both read the same Redux state.
export default function AccountBadge() {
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
