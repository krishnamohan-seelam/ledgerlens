import { Button, ButtonGroup } from "@blueprintjs/core";
import { useTxnFilters } from "../useTxnFilters.js";

/**
 * Cursor paging. There is no "previous" cursor from the API, and none is needed:
 * every page change is a URL change, so the browser's Back button is "previous page".
 * @param {{ nextCursor: string | null | undefined }} props
 */
export default function Pager({ nextCursor }) {
    const { cursor, setCursor } = useTxnFilters();
    return (
        <ButtonGroup>
            <Button icon="double-chevron-left" disabled={!cursor} onClick={() => setCursor(null)} text="First page" />
            <Button rightIcon="chevron-right" disabled={!nextCursor} onClick={() => setCursor(nextCursor)} text="Next page" />
        </ButtonGroup>
    );
}