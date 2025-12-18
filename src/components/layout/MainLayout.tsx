import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/utils/cn";
import { LayoutDashboard, ArrowRightLeft, Wallet } from "lucide-react";

interface MainLayoutProps {
    children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
    const location = useLocation();

    const navItems = [
        { href: "/", label: "Dashboard", icon: LayoutDashboard },
        { href: "/transfer", label: "Transfer", icon: ArrowRightLeft },
    ];

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col md:flex-row">
            {/* Sidebar / Mobile Header */}
            <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background md:flex">
                <div className="flex h-14 items-center border-b px-6 lg:h-[60px]">
                    <Link to="/" className="flex items-center gap-2 font-semibold">
                        <Wallet className="h-6 w-6" />
                        <span>MiniWallet</span>
                    </Link>
                </div>
                <nav className="flex-1 overflow-auto py-4">
                    <ul className="grid gap-1 px-2 text-sm font-medium">
                        {navItems.map((item) => (
                            <li key={item.href}>
                                <Link
                                    to={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                        location.pathname === item.href
                                            ? "bg-muted text-primary"
                                            : "text-muted-foreground"
                                    )}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between p-4 border-b bg-background sticky top-0 z-20">
                <div className="flex items-center gap-2 font-semibold">
                    <Wallet className="h-6 w-6" />
                    <span>MiniWallet</span>
                </div>
                <nav className="flex gap-4">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={cn(
                                "p-2 rounded-md",
                                location.pathname === item.href ? "bg-muted" : ""
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                        </Link>
                    ))}
                </nav>
            </div>

            {/* Main Content */}
            <main className="flex-1 md:pl-64">
                <div className="flex flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                    {children}
                </div>
            </main>
        </div>
    );
};
