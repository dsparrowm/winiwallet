import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { useWalletStore } from "@/store/useWalletStore";
import type { ChangeEvent } from "react";

export const TransactionFilters = () => {
    const { filter, setFilter } = useWalletStore();

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFilter({ search: e.target.value });
    };

    const handleCategoryChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setFilter({ category: e.target.value });
    };

    // Unique categories from data? Or hardcoded common ones?
    // Ideally derived from existing transactions + standard ones.
    const categories = [
        { label: "All Categories", value: "" },
        { label: "Food", value: "Food" },
        { label: "Transport", value: "Transport" },
        { label: "Entertainment", value: "Entertainment" },
        { label: "Income", value: "Income" },
        { label: "Transfer", value: "Transfer" },
    ];

    return (
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex-1">
                <Input
                    placeholder="Search merchant..."
                    value={filter.search}
                    onChange={handleSearchChange}
                    className="w-full"
                />
            </div>
            <div className="w-full md:w-48">
                <Select
                    options={categories}
                    value={filter.category}
                    onChange={handleCategoryChange}
                    aria-label="Filter by category"
                />
            </div>
            <div className="flex gap-2">
                <Input
                    type="date"
                    label="From"
                    className="w-full md:w-auto"
                    value={filter.dateRange.from || ''}
                    onChange={(e) => setFilter({ dateRange: { ...filter.dateRange, from: e.target.value || undefined } })}
                />
                <Input
                    type="date"
                    label="To"
                    className="w-full md:w-auto"
                    value={filter.dateRange.to || ''}
                    onChange={(e) => setFilter({ dateRange: { ...filter.dateRange, to: e.target.value || undefined } })}
                />
            </div>
        </div>
    );
};
