import { useDispatch, useSelector } from 'react-redux'
import { Button, ButtonGroup, FormGroup, InputGroup, Section, SectionCard } from '@blueprintjs/core'
import {
    dateRangeChanged, densityToggled, selectionCleared,
    selectDateFrom, selectDateTo, selectDensity, selectSelectedCount,
} from "../uiSlice.js";

export default function TransactionControls() {
    const dispatch = useDispatch()
    const from = useSelector(selectDateFrom)
    const to = useSelector(selectDateTo)
    const density = useSelector(selectDensity)
    const selectedCount = useSelector(selectSelectedCount)

    return (
        <Section title="Transaction controls" compact>
            <SectionCard style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
                <FormGroup label="From" labelFor="date-from" style={{ margin: 0 }}>
                    <InputGroup
                        id="date-from"
                        type="date"
                        value={from ?? ''}
                        max={to ?? undefined}
                        onValueChange={v => dispatch(dateRangeChanged({ from: v, to }))}
                    />
                </FormGroup>
                <FormGroup label="To" labelFor="date-to" style={{ margin: 0 }}>
                    <InputGroup
                        id="date-to"
                        type="date"
                        value={to ?? ''}
                        min={from ?? undefined}
                        onValueChange={v => dispatch(dateRangeChanged({ from, to: v }))}
                    />
                </FormGroup>
                <Button
                    icon="cross"
                    variant="minimal"
                    disabled={!from && !to}
                    onClick={() => dispatch(dateRangeChanged({ from: null, to: null }))}
                >
                    Clear dates
                </Button>
                <ButtonGroup>
                    <Button icon="tick" disabled>{selectedCount} selected</Button>
                    <Button
                        icon="cross"
                        aria-label="Clear selection"
                        disabled={selectedCount === 0}
                        onClick={() => dispatch(selectionCleared())}
                    />
                </ButtonGroup>
                <Button
                    icon={density === 'compact' ? 'collapse-all' : 'expand-all'}
                    onClick={() => dispatch(densityToggled())}
                >
                    Density: {density}
                </Button>
            </SectionCard>
        </Section>
    )
}
