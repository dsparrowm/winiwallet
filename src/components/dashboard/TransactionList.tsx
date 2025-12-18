import { Badge } from "@/components/common/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/Card";
import { useWalletStore } from "@/store/useWalletStore";
import { formatCurrency } from "@/utils/format";
import { format, parseISO, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { TransactionFilters } from "./TransactionFilters";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/common/Button";

export const TransactionList = () => {
    const { transactions, accounts, filter } = useWalletStore();

    // Calculate running balances
    // We work backwards from the current account balances because 'transactions' are historically latest-first (mostly)
    // but the store source of truth for 'balance' is the CURRENT state.
    const transactionsWithBalance = useMemo(() => {
        // Create a map of current balances by account
        const balanceMap = new Map(accounts.map(a => [a.id, a.balance]));

        // Sort transactions by date descending (newest first) to walk backward
        const sortedTx = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return sortedTx.map(tx => {
            const currentBal = balanceMap.get(tx.accountId) || 0;
            const balanceAtTx = currentBal; // The balance "after" this transaction occurred (which is what we show)

            // Update the running balance for the *next* iteration (which is the previous transaction in time)
            // If it was a credit (+), previous balance was (current - amount)
            // If it was a debit (-), previous balance was (current + amount)
            const prevBal = tx.type === 'credit'
                ? currentBal - tx.amount
                : currentBal + tx.amount;

            balanceMap.set(tx.accountId, prevBal);

            return { ...tx, runningBalance: balanceAtTx };
        });
    }, [transactions, accounts]);

    // Memoize filtered transactions
    const filteredTransactions = useMemo(() => {
        return transactionsWithBalance.filter((tx) => {
            const matchesSearch = tx.merchant.toLowerCase().includes(filter.search.toLowerCase());
            const matchesCategory = filter.category && filter.category !== 'All' ? tx.category === filter.category : true;
            let matchesDate = true;

            if (filter.dateRange.from && filter.dateRange.to) {
                const txDate = parseISO(tx.date);
                const start = startOfDay(parseISO(filter.dateRange.from));
                const end = endOfDay(parseISO(filter.dateRange.to));
                matchesDate = isWithinInterval(txDate, { start, end });
            }

            return matchesSearch && matchesCategory && matchesDate;
        });
    }, [transactionsWithBalance, filter]);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter]);

    // Calculate pagination details
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + itemsPerPage);

    const handlePrevious = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    const handleNext = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <CardTitle>Transactions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col">
                <TransactionFilters />

                <div className="rounded-md border flex-1">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full caption-bottom text-sm text-left">
                            <thead className="[&_tr]:border-b">
                                <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground w-[100px]">Date</th>
                                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Merchant</th>
                                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Category</th>
                                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Amount</th>
                                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right hidden md:table-cell">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="[&_tr:last-child]:border-0">
                                {paginatedTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-muted-foreground">
                                            No transactions found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedTransactions.map((tx) => (
                                        <tr key={tx.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                            <td className="p-4 align-middle font-medium">{format(parseISO(tx.date), "MMM d, yyyy")}</td>
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold">{tx.merchant}</span>
                                                    <span className="text-xs text-muted-foreground md:hidden">{format(parseISO(tx.date), "MMM d")}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle">
                                                <Badge variant="secondary" className="font-normal">
                                                    {tx.category}
                                                </Badge>
                                            </td>
                                            <td className={cn("p-4 align-middle text-right font-medium",
                                                tx.type === 'credit'
                                                    ? "text-green-600 dark:text-green-400"
                                                    : "text-red-600 dark:text-red-400"
                                            )}>
                                                <div className="flex items-center justify-end gap-1">
                                                    {tx.type === 'credit' ? (
                                                        <ArrowDownLeft className="h-3 w-3" />
                                                    ) : (
                                                        <ArrowUpRight className="h-3 w-3" />
                                                    )}
                                                    {tx.type === 'debit' ? '-' : '+'}{formatCurrency(tx.amount)}
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle text-right font-medium text-muted-foreground hidden md:table-cell">
                                                {formatCurrency(tx.runningBalance)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Controls */}
                {filteredTransactions.length > 0 && (
                    <div className="flex items-center justify-between py-2">
                        <div className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages || 1}
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrevious}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNext}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
