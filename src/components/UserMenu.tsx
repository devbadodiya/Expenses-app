"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import {
    User,
    Settings,
    Moon,
    Sun,
    Keyboard,
    HelpCircle,
    LogOut,
    X
} from "lucide-react";
import Link from "next/link";

export function UserMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const { signOut } = useAuthActions();

    const user = useQuery(api.users.get);

    // Load dark mode preference from localStorage
    useEffect(() => {
        const saved = localStorage.getItem("darkMode");
        if (saved === "true") {
            setDarkMode(true);
            document.documentElement.classList.add("dark");
        }
    }, []);

    // Close panel when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setShowShortcuts(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Toggle dark mode
    const toggleDarkMode = () => {
        const newValue = !darkMode;
        setDarkMode(newValue);
        localStorage.setItem("darkMode", String(newValue));
        if (newValue) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key === "k") {
                event.preventDefault();
                document.querySelector<HTMLInputElement>('input[placeholder*="Search"]')?.focus();
            }
            if ((event.metaKey || event.ctrlKey) && event.key === "n") {
                event.preventDefault();
                window.location.href = "/dashboard/invoices/new";
            }
            if ((event.metaKey || event.ctrlKey) && event.key === "e") {
                event.preventDefault();
                window.location.href = "/dashboard/expenses/new";
            }
            if ((event.metaKey || event.ctrlKey) && event.key === "d") {
                event.preventDefault();
                window.location.href = "/dashboard";
            }
            if ((event.metaKey || event.ctrlKey) && event.key === "/") {
                event.preventDefault();
                setShowShortcuts(prev => !prev);
                setIsOpen(true);
            }
        }
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    const shortcuts = [
        { keys: ["⌘", "K"], description: "Search" },
        { keys: ["⌘", "N"], description: "New Invoice" },
        { keys: ["⌘", "E"], description: "New Expense" },
        { keys: ["⌘", "D"], description: "Dashboard" },
        { keys: ["⌘", "/"], description: "Keyboard Shortcuts" },
    ];

    return (
        <div className="relative" ref={panelRef}>
            <button
                onClick={() => { setIsOpen(!isOpen); setShowShortcuts(false); }}
                className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold cursor-pointer shadow-sm hover:shadow-md transition-shadow"
            >
                {user?.image ? (
                    <img src={user.image} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    user?.name?.charAt(0).toUpperCase() || "U"
                )}
            </button>

            {isOpen && !showShortcuts && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                    {/* User Info Header */}
                    <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            {user?.image ? (
                                <img src={user.image} alt="Avatar" className="w-12 h-12 rounded-full object-cover" />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-lg font-bold">
                                    {user?.name?.charAt(0).toUpperCase() || "U"}
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 dark:text-white truncate">{user?.name || "User"}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user?.email || ""}</p>
                            </div>
                        </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleDarkMode}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                {darkMode ? <Moon size={18} /> : <Sun size={18} />}
                                <span className="text-sm font-medium">Dark Mode</span>
                            </div>
                            <div className={`w-10 h-5 rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'} relative`}>
                                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
                            </div>
                        </button>

                        {/* Keyboard Shortcuts */}
                        <button
                            onClick={() => setShowShortcuts(true)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            <Keyboard size={18} />
                            <span className="text-sm font-medium">Keyboard Shortcuts</span>
                            <span className="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">⌘/</span>
                        </button>

                        {/* Settings */}
                        <Link
                            href="/dashboard/settings"
                            onClick={() => setIsOpen(false)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            <Settings size={18} />
                            <span className="text-sm font-medium">Settings</span>
                        </Link>

                        {/* Help */}
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <HelpCircle size={18} />
                            <span className="text-sm font-medium">Help & Support</span>
                        </button>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-gray-100 dark:border-gray-700 py-2">
                        <button
                            onClick={() => signOut()}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <LogOut size={18} />
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Keyboard Shortcuts Panel */}
            {isOpen && showShortcuts && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Keyboard Shortcuts</h3>
                        <button
                            onClick={() => setShowShortcuts(false)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            <X size={16} />
                        </button>
                    </div>
                    <div className="py-2">
                        {shortcuts.map((shortcut, index) => (
                            <div key={index} className="flex items-center justify-between px-4 py-2.5">
                                <span className="text-sm text-gray-600 dark:text-gray-400">{shortcut.description}</span>
                                <div className="flex items-center gap-1">
                                    {shortcut.keys.map((key, i) => (
                                        <span
                                            key={i}
                                            className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded border border-gray-200 dark:border-gray-600"
                                        >
                                            {key}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
