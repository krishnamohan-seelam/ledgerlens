formatMinor(minor, currency = 'INR', locale = 'en-IN') {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(minor / 100);

}
export default formatMinor;
