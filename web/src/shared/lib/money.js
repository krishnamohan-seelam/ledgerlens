/**
 * Formats an amount in minor units (e.g. paise/cents) as a localized currency string.
 * @param {number} minor
 * @param {string} [currency='INR']
 * @param {string} [locale='en-IN']
 * @returns {string}
 */

export function formatMinor(minor, currency = 'INR', locale = 'en-IN') {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(minor / 100);

}
/**
 * Sums amountMinor across rows. Returns minor units; does not mutate `rows`.
 *
 * LIMITATION: this is a raw numeric sum and ignores `currency`. Adding INR paise
 * to USD cents is meaningless, so the caller MUST pass rows of ONE currency
 * (e.g. `sumMinor(rows.filter(r => r.currency === 'INR'))`). Deliberately not
 * hard-coded to INR: silently dropping rows would hide data and bake one
 * currency into a generic helper. Revisit with per-currency grouping or a
 * mixed-currency guard once FX/rates are in scope.
 * @param {ReadonlyArray<{ amountMinor: number }>} rows
 * @returns {number}
 */
export function sumMinor(rows) {
    return rows.reduce((total, row) => total + row.amountMinor, 0);
}

/**
 * Converts a decimal string such as "1250.5" or "-3.07" to minor units, without floating point.
 * `Math.round(Number(s) * 100)` is wrong for some inputs (1.005 * 100 = 100.49999...).
 * Expects what the form's Zod regex allows: optional "-", digits, at most two decimals.
 * @param {string} amount
 * @returns {number}
 */
export function toMinor(amount) {
    const negative = amount.startsWith("-");
    const [whole = "0", frac = ""] = amount.replace("-", "").split(".");
    const minor = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
    return negative ? -minor : minor;
}
