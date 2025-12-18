import { useWalletStore } from "@/store/useWalletStore";
import { BalanceSummary } from "@/components/dashboard/BalanceSummary";
import { TransactionList } from "@/components/dashboard/TransactionList";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Transaction } from "@/types";

export const Dashboard = () => {
    const { accounts, transactions } = useWalletStore();

    // Data is initialized in the store, so we don't need to fetch on mount.
    // This prevents overwriting state changes (like transfers) when navigating back to Dashboard.

    // Calculate totals dynamically based on Main Account or All?
    // Let's assume Main Account for the big balance, and stats from all transactions for income/expense
    // Or filtered stats? Usually dashboard summary is for "current view".
    // But requirement 1 says "Transactions List ... running balance".
    // Dashboard usually shows current financial state.

    // Let's pick the first account as "Main" for the balance display.
    const mainAccount = accounts[0];

    // Calculate Income/Expense from transactions (for this month maybe? or all time?)
    // Let's do all time for simplicity unless filtered.
    const income = transactions
        .filter((t: Transaction) => t.type === 'credit')
        .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

    const expenses = transactions
        .filter((t: Transaction) => t.type === 'debit')
        .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

    return (
        <MainLayout>
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">Overview of your finances</p>
                </div>

                <BalanceSummary
                    accounts={accounts}
                    income={income}
                    expenses={expenses}
                    currency={mainAccount?.currency || 'NGN'}
                />

                <TransactionList />
            </div>
        </MainLayout>
    );
};
