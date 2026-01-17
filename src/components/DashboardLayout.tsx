"use client";

import { Authenticated, Unauthenticated } from "convex/react";
import { Sidebar } from "./Sidebar";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Search } from "lucide-react";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Authenticated>
                <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
                    <Sidebar />
                    <div className="flex-1 flex flex-col h-screen overflow-hidden">
                        {/* Top Navbar */}
                        <header className="h-16 flex items-center justify-between px-8 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-10">
                            <div className="flex items-center gap-4 text-gray-500 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors w-96 ml-4">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search invoices, expenses..."
                                    className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-400 dark:placeholder:text-gray-500 dark:text-white focus:ring-0"
                                />
                            </div>
                            <div className="flex items-center gap-4">
                                <NotificationBell />
                                <UserMenu />
                            </div>
                        </header>

                        {/* Main Content Area */}
                        <main className="flex-1 overflow-y-auto p-8 bg-gray-50 dark:bg-gray-900">
                            {children}
                        </main>
                    </div>
                </div>
            </Authenticated>
            <Unauthenticated>
                <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-600 animate-pulse" />
                        <p className="text-gray-500 dark:text-gray-400">Authenticating...</p>
                        <RedirectToLogin />
                    </div>
                </div>
            </Unauthenticated>
        </>
    );
}

function RedirectToLogin() {
    const router = useRouter();
    useEffect(() => {
        router.push("/auth");
    }, [router]);
    return null;
}
