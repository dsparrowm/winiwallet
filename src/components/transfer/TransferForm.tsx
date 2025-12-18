import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { useWalletStore } from "@/store/useWalletStore";
import { useState } from "react";
import { CheckCircle2, ArrowRightLeft, Wallet, Banknote, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/utils/format";

// Schema
const transferSchema = z.object({
    fromAccountId: z.string().min(1, "Select source account"),
    toAccountId: z.string().min(1, "Select destination account"),
    amount: z.string()
        .min(1, "Amount is required")
        .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
        .refine(val => parseFloat(val) > 0, "Amount must be positive"),
    description: z.string().optional(),
});

type TransferFormValues = z.infer<typeof transferSchema>;

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

export const TransferForm = () => {
    const { accounts, transfer } = useWalletStore();
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const defaultFrom = accounts[0]?.id || "";
    const defaultTo = accounts[1]?.id || "";

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch } = useForm<TransferFormValues>({
        resolver: zodResolver(transferSchema),
        defaultValues: {
            fromAccountId: defaultFrom,
            toAccountId: defaultTo,
            amount: "",
            description: ""
        }
    });

    const fromId = watch("fromAccountId");
    const currentAmount = watch("amount");

    const fromAccount = accounts.find(a => a.id === fromId);

    const onSubmit = async (data: TransferFormValues) => {
        setStatus('idle');
        setErrorMessage('');

        try {
            if (data.fromAccountId === data.toAccountId) {
                throw new Error("Cannot transfer to the same account");
            }
            if (!fromAccount || fromAccount.balance < parseFloat(data.amount)) {
                throw new Error("Insufficient funds");
            }

            await transfer(data.fromAccountId, data.toAccountId, parseFloat(data.amount), data.description || "Transfer");

            setStatus('success');
            reset({ fromAccountId: data.fromAccountId, toAccountId: data.toAccountId, amount: "", description: "" });
            setTimeout(() => setStatus('idle'), 3000);
        } catch (err) {
            setStatus('error');
            setErrorMessage(err instanceof Error ? err.message : "Transfer failed");
        }
    };

    const handleSwap = () => {
        const from = watch("fromAccountId");
        const to = watch("toAccountId");
        setValue("fromAccountId", to);
        setValue("toAccountId", from);
    };

    const handleQuickAmount = (amount: number) => {
        const current = parseFloat(currentAmount || "0");
        setValue("amount", (current + amount).toFixed(2));
    };

    return (
        <div className="max-w-2xl mx-auto">
            <AnimatePresence mode="wait">
                {status === 'success' ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex flex-col items-center justify-center p-12 bg-card rounded-2xl shadow-lg border border-border text-center"
                    >
                        <div className="h-20 w-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Transfer Successful!</h2>
                        <p className="text-muted-foreground mb-8">Your money is on its way.</p>
                        <Button variant="outline" onClick={() => setStatus('idle')}>
                            Make Another Transfer
                        </Button>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden"
                    >
                        <form onSubmit={handleSubmit(onSubmit)}>
                            {/* Header / Account Selector */}
                            <div className="p-6 md:p-8 bg-muted/30 border-b border-border">
                                <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
                                    <div className="flex-1 w-full relative group">
                                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">From</label>
                                        <select
                                            {...register("fromAccountId")}
                                            className="w-full p-4 pl-12 bg-background border border-input rounded-xl appearance-none focus:ring-2 focus:ring-primary focus:border-primary transition-all cursor-pointer hover:border-primary/50"
                                        >
                                            {accounts.map(acc => (
                                                <option key={acc.id} value={acc.id}>
                                                    {acc.name} - {formatCurrency(acc.balance, acc.currency)}
                                                </option>
                                            ))}
                                        </select>
                                        <Wallet className="absolute left-4 top-[38px] h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleSwap}
                                        className="p-2 rounded-full bg-background border border-border shrink-0 md:mt-6 hover:bg-muted transition-colors active:scale-95 group"
                                        title="Swap Accounts"
                                    >
                                        <ArrowRightLeft className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </button>

                                    <div className="flex-1 w-full relative group">
                                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">To</label>
                                        <select
                                            {...register("toAccountId")}
                                            className="w-full p-4 pl-12 bg-background border border-input rounded-xl appearance-none focus:ring-2 focus:ring-primary focus:border-primary transition-all cursor-pointer hover:border-primary/50"
                                        >
                                            {accounts.map(acc => (
                                                <option key={acc.id} value={acc.id}>
                                                    {acc.name}
                                                </option>
                                            ))}
                                        </select>
                                        <Banknote className="absolute left-4 top-[38px] h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                </div>
                            </div>

                            {/* Amount Section */}
                            <div className="p-6 md:p-12 flex flex-col items-center gap-8">
                                <div className="w-full max-w-sm mx-auto text-center space-y-4">
                                    <label className="text-sm font-medium text-muted-foreground">Enter Amount</label>
                                    <div className="relative flex items-center justify-center">
                                        <span className="text-4xl md:text-5xl font-bold text-muted-foreground absolute left-0 md:left-4 top-1/2 -translate-y-1/2">
                                            {fromAccount?.currency === 'USD' ? '$' : '₦'}
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            {...register("amount")}
                                            className="w-full bg-transparent text-center text-5xl md:text-6xl font-bold tracking-tight outline-none placeholder:text-muted-foreground/20"
                                        />
                                    </div>
                                    {errors.amount && (
                                        <p className="text-red-500 text-sm font-medium animate-pulse">{errors.amount.message}</p>
                                    )}
                                    {status === 'error' && (
                                        <p className="text-red-500 text-sm font-medium bg-red-100 dark:bg-red-900/20 py-2 px-4 rounded-full">{errorMessage}</p>
                                    )}
                                </div>

                                {/* Quick Amounts */}
                                <div className="flex flex-wrap gap-2 justify-center">
                                    {QUICK_AMOUNTS.map(amt => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => handleQuickAmount(amt)}
                                            className="px-4 py-2 rounded-full border border-border hover:border-primary hover:bg-primary/5 text-sm font-medium transition-all active:scale-95"
                                        >
                                            +{amt}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Footer / Description */}
                            <div className="p-6 md:p-8 bg-muted/30 border-t border-border flex flex-col md:flex-row gap-4 items-center">
                                <Input
                                    placeholder="Add a note (optional)"
                                    {...register("description")}
                                    className="bg-background border-none shadow-none focus-visible:ring-1"
                                    containerClassName="w-full md:flex-1"
                                />
                                <Button
                                    type="submit"
                                    size="lg"
                                    isLoading={isSubmitting}
                                    className="w-full md:w-auto min-w-[150px] h-12 text-lg shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                                >
                                    {isSubmitting ? (
                                        <RefreshCcw className="h-5 w-5 animate-spin mr-2" />
                                    ) : (
                                        "Send Money"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
