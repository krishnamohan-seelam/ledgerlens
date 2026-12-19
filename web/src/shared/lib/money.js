/**
 * Formats an amount in minor units (e.g. paise/cents) as a localized currency string.
 * @param {number} minor
 * @param {string} [currency='INR']
 * @param {string} [locale='en-IN']
 * @returns {string}
 */

function formatMinor(minor, currency = 'INR', locale = 'en-IN') {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(minor / 100);

}
export default formatMinor;
