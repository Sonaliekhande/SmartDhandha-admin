import { describe, expect, it } from "vitest";
import { calculateLedgerTotals } from "./ledgerCalculations";

describe("calculateLedgerTotals", () => {
    it("uses credit minus debit for the outstanding amount", () => {
        expect(calculateLedgerTotals([
            { type: "credit", amount: 5000 },
            { type: "debit", amount: 2000 },
        ])).toEqual({ totalCredit: 5000, totalDebit: 2000, balance: 3000 });
    });

    it("does not allow invalid legacy amounts to corrupt the summary", () => {
        expect(calculateLedgerTotals([
            { type: "credit", amount: 100 },
            { type: "debit", amount: "invalid" },
        ])).toEqual({ totalCredit: 100, totalDebit: 0, balance: 100 });
    });
});
