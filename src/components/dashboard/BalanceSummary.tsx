import { Card, CardContent } from "@/components/common/Card";
import { formatCurrency } from "@/utils/format";
import { ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react";

import type { Account } from "@/types";

interface BalanceSummaryProps {
    accounts: Account[];
    income: number;
    expenses: number;
    currency?: string;
}

export const BalanceSummary = ({ accounts, income, expenses, currency = "NGN" }: BalanceSummaryProps) => {
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-gradient-to-br from-primary via-[#E04F34] to-[#F58232] text-primary-foreground border-none shadow-xl shadow-orange-500/20">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between space-y-0 pb-2">
                        <p className="text-sm font-medium opacity-90">Total Balance</p>
                        <div className="p-2 bg-white/10 rounded-full">
                            <Wallet className="h-4 w-4 text-white" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold mb-4 tracking-tight">{formatCurrency(totalBalance, currency)}</div>

                    <div className="space-y-2">
                        {accounts.map((acc) => (
                            <div key={acc.id} className="flex justify-between text-sm opacity-90 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                                <span>{acc.name}</span>
                                <span className="font-semibold">{formatCurrency(acc.balance, acc.currency)}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between space-y-0 pb-2">
                        <p className="text-sm font-medium text-muted-foreground">Income</p>
                        <div className="rounded-full bg-green-100 p-2 dark:bg-green-900/30">
                            <ArrowDownLeft className="h-4 w-4 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">{formatCurrency(income, currency)}</div>
                    <p className="text-xs text-muted-foreground mt-1">+12% from last month</p>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#E04F34] shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between space-y-0 pb-2">
                        <p className="text-sm font-medium text-muted-foreground">Expenses</p>
                        <div className="rounded-full bg-orange-100 p-2 dark:bg-orange-900/30">
                            <ArrowUpRight className="h-4 w-4 text-[#E04F34]" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-[#E04F34] mt-2">{formatCurrency(expenses, currency)}</div>
                    <p className="text-xs text-muted-foreground mt-1">+4% from last month</p>
                </CardContent>
            </Card>
        </div>
    );
};
