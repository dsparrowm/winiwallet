export interface Account {
    id: string;
    name: string;
    balance: number;
    currency: string;
}

export type TransactionType = 'credit' | 'debit';

export interface Transaction {
    id: string;
    date: string;
    merchant: string;
    category: string;
    amount: number;
    type: TransactionType;
    accountId: string;
}

export interface TransactionFilter {
    search: string;
    category: string;
    dateRange: {
        from: string | undefined;
        to: string | undefined;
    };
}
