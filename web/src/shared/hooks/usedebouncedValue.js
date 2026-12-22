import { useEffect, useState } from "react";

/**
 * Returns `value`, but only after it has stopped changing for `delayMs`.
 * @template T
 * @param {T} value
 * @param {number} [delayMs=250]
 * @returns {T}
 */

export function useDebouncedValue(value, delayMs = 250) {

    const [debounced, setDebounced] = useState(value)
    useEffect(() => {
        const timeout = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timeout);
    }, [value, delayMs]);
    return debounced;
}
