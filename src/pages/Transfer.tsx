import { MainLayout } from "@/components/layout/MainLayout";
import { TransferForm } from "@/components/transfer/TransferForm";

export const Transfer = () => {
    return (
        <MainLayout>
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Transfers</h1>
                    <p className="text-muted-foreground">Send money to other accounts</p>
                </div>
                <TransferForm />
            </div>
        </MainLayout>
    );
};
