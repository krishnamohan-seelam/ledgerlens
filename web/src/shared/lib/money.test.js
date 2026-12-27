// src/shared/lib/money.test.js
import { describe, expect, test } from "vitest";
import { formatMinor, sumMinor, toMinor } from "./money.js";

describe("money", () => {
    test("formats paise as rupees with Indian grouping",
        () => { expect(formatMinor(12345678)).toBe("₹1,23,456.78"); });
    test("sums the minor units of all rows", () => {
        expect(sumMinor([{ amountMinor: 10 }, { amountMinor: 20 }])).toBe(30);
        expect(sumMinor([])).toBe(0);
    });

    test.each([
        ["1250", 125000],
        ["1250.5", 125050],
        ["-3.07", -307],
    ])("converts %s to %i", (input, expected) => {
        expect(toMinor(input)).toBe(expected);
    });

});
