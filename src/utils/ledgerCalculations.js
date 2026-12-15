export const calculateLedgerTotals = (transactions) =>
    transactions.reduce((totals, transaction) => {
        const amount = Number(transaction.amount);
        if (!Number.isFinite(amount)) return totals;

        if (transaction.type === "credit") totals.totalCredit += amount;
        if (transaction.type === "debit") totals.totalDebit += amount;
        totals.balance = totals.totalCredit - totals.totalDebit;
        return totals;
    }, { totalCredit: 0, totalDebit: 0, balance: 0 });
