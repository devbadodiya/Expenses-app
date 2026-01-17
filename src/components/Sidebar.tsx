"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthActions } from "@convex-dev/auth/react";
import { motion } from "framer-motion";
import {
    LayoutDashboard,
    FileText,
    Receipt,
    RefreshCcw,
    Building2,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Settings,
    User,
    Wallet
} from "lucide-react";
import { useState } from "react";

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/invoices", label: "Invoices", icon: FileText },
    { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
    { href: "/dashboard/recurring", label: "Recurring", icon: RefreshCcw },
    { href: "/dashboard/accounts", label: "Accounts", icon: Wallet },
    { href: "/dashboard/vendors", label: "Vendors", icon: Building2 },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { signOut } = useAuthActions();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <motion.aside
            initial={{ width: 240 }}
            animate={{ width: collapsed ? 80 : 240 }}
            className="relative h-screen flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-8 bg-blue-600 text-white rounded-full p-1 shadow-md hover:bg-blue-700 transition-colors z-50"
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            {/* Logo Area */}
            <div className="p-6 flex items-center gap-3 overflow-hidden">
                <div className="min-w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                    S
                </div>
                {!collapsed && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="font-bold text-xl text-gray-900 dark:text-white tracking-tight whitespace-nowrap"
                    >
                        Flowly
                    </motion.span>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto overflow-x-hidden">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative",
                                isActive
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                            )}
                        >
                            <Icon size={20} className="min-w-[20px]" />
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="font-medium whitespace-nowrap"
                                >
                                    {item.label}
                                </motion.span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Actions */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
                <button
                    onClick={() => signOut()}
                    className={cn(
                        "flex items-center gap-3 px-3 py-2.5 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg w-full transition-all group",
                        collapsed && "justify-center"
                    )}
                >
                    <LogOut size={20} className="min-w-[20px]" />
                    {!collapsed && <span className="font-medium whitespace-nowrap">Sign Out</span>}
                </button>
            </div>
        </motion.aside>
    );
}
