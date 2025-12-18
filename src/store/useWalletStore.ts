import { create, type StateCreator } from 'zustand';
import type { Account, Transaction, TransactionFilter } from '@/types';
import accountsData from '@/data/accounts.json';
import transactionsData from '@/data/transactions.json';
import { parseISO, isWithinInterval } from 'date-fns';

interface WalletState {
    accounts: Account[];
    transactions: Transaction[];
    filter: TransactionFilter;

    // Actions
    fetchData: () => void;
    setFilter: (filter: Partial<TransactionFilter>) => void;
    transfer: (fromAccountId: string, toAccountId: string, amount: number, category?: string) => Promise<void>;
}

const createWalletStore: StateCreator<WalletState> = (set, get) => ({
    accounts: accountsData as Account[],
    transactions: transactionsData as unknown as Transaction[],
    filter: {
        search: '',
        category: 'All', // Default category
        dateRange: { from: undefined, to: undefined },
    },

    fetchData: () => {
        // Simulate API fetch delay
        setTimeout(() => {
            set({
                // Cast JSON data to types. In a real app we'd validate this.
                accounts: accountsData as Account[],
                transactions: transactionsData as unknown as Transaction[]
            });
        }, 500);
    },

    setFilter: (newFilter: Partial<TransactionFilter>) => {
        set((state) => ({ filter: { ...state.filter, ...newFilter } }));
    },

    transfer: async (fromAccountId: string, toAccountId: string, amount: number, category: string = 'Transfer') => {
        const { accounts, transactions } = get();
        const fromAccount = accounts.find((a: Account) => a.id === fromAccountId);
        const toAccount = accounts.find((a: Account) => a.id === toAccountId);

        if (!fromAccount || !toAccount) throw new Error("Invalid accounts");
        if (fromAccount.balance < amount) throw new Error("Insufficient funds");

        // Optimistic Update
        const newTransaction: Transaction = {
            id: `tx_${Date.now()}`,
            date: new Date().toISOString(),
            merchant: `Transfer to ${toAccount.name}`,
            category,
            amount,
            type: 'debit',
            accountId: fromAccountId
        };

        const updatedAccounts = accounts.map((acc: Account) => {
            if (acc.id === fromAccountId) return { ...acc, balance: acc.balance - amount };
            if (acc.id === toAccountId) return { ...acc, balance: acc.balance + amount };
            return acc;
        });

        const previousState = {
            accounts: accounts,
            transactions: transactions
        };

        set({
            accounts: updatedAccounts,
            transactions: [newTransaction, ...transactions]
        });

        try {
            // Simulate API call
            // In a real app, this would be an axios/fetch call
            await new Promise((resolve) => {
                // Simulate random failure for "Revert on Error" requirement demo?
                // For now, just success. 
                setTimeout(resolve, 800);
            });
        } catch (error) {
            // Revert on error
            set(previousState);
            throw error;
        }
    }
});

export const useWalletStore = create<WalletState>(createWalletStore);

// Selector for filtered transactions
export const selectFilteredTransactions = (state: WalletState) => {
    const { transactions, filter } = state;
    return transactions.filter(tx => {
        const matchesSearch = tx.merchant.toLowerCase().includes(filter.search.toLowerCase());
        const matchesCategory = filter.category && filter.category !== 'All' ? tx.category === filter.category : true;
        let matchesDate = true;

        if (filter.dateRange.from && filter.dateRange.to) {
            const txDate = parseISO(tx.date);
            matchesDate = isWithinInterval(txDate, { start: parseISO(filter.dateRange.from as string), end: parseISO(filter.dateRange.to as string) });
        }

        return matchesSearch && matchesCategory && matchesDate;
    });
};
