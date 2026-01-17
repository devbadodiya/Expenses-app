"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import { MoneyFlowChart } from "@/components/charts/MoneyFlowChart";
import { ExpenseBreakdownChart } from "@/components/charts/ExpenseBreakdownChart";
import { ArrowUpRight, ArrowDownRight, TrendingUp, DollarSign, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
    const summary = useQuery(api.dashboard.getSummary);

    if (!summary) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };

    const expenseChange = summary.lastMonthExpenses > 0
        ? ((summary.thisMonthExpenses - summary.lastMonthExpenses) / summary.lastMonthExpenses * 100).toFixed(1)
        : 0;

    const isExpenseUp = Number(expenseChange) > 0;

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Financial Overview
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400">Welcome back, here's what's happening today.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/dashboard/expenses/new">
                        <Button variant="outline">Add Expense</Button>
                    </Link>
                    <Link href="/dashboard/invoices/new">
                        <Button>+ New Invoice</Button>
                    </Link>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(summary.totalRevenue - summary.totalExpenses)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1 text-emerald-500" />
                            <span className="text-emerald-500 font-medium">+12.5%</span>
                            <span className="ml-1">vs last month</span>
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Monthly Spend</CardTitle>
                        <ArrowDownRight className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(summary.thisMonthExpenses)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center">
                            {isExpenseUp ? (
                                <TrendingUp className="w-3 h-3 mr-1 text-rose-500" />
                            ) : (
                                <ArrowDownRight className="w-3 h-3 mr-1 text-emerald-500" />
                            )}
                            <span className={isExpenseUp ? "text-rose-500 font-medium" : "text-emerald-500 font-medium"}>
                                {Math.abs(Number(expenseChange))}%
                            </span>
                            <span className="ml-1">vs last month</span>
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Income</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.pendingInvoices}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Invoices awaiting payment
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Recurring</CardTitle>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(summary.upcomingPayments)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Monthly commitments
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid gap-6 md:grid-cols-7">
                <div className="md:col-span-4">
                    <MoneyFlowChart data={summary.moneyFlowData} />
                </div>
                <div className="md:col-span-3">
                    <ExpenseBreakdownChart data={summary.expenseBreakdownData} />
                </div>
            </div>

            {/* Recent Activity Grid */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg">Recent Invoices</CardTitle>
                        <Link href="/dashboard/invoices" className="text-sm text-primary hover:underline">
                            View All →
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {summary.recentInvoices.map((inv) => (
                                <div key={inv._id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                                            {inv.customerName.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{inv.customerName}</p>
                                            <p className="text-xs text-muted-foreground">#{inv.number}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-medium text-sm">{formatCurrency(inv.totalAmount)}</p>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${inv.status === 'paid'
                                            ? 'bg-emerald-500/10 text-emerald-500'
                                            : 'bg-amber-500/10 text-amber-500'
                                            }`}>
                                            {inv.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {summary.recentInvoices.length === 0 && (
                                <p className="text-center text-muted-foreground py-4">No recent invoices</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg">Recent Expenses</CardTitle>
                        <Link href="/dashboard/expenses" className="text-sm text-primary hover:underline">
                            View All →
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {summary.recentExpenses.map((exp) => (
                                <div key={exp._id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-rose-500/10 flex items-center justify-center">
                                            <span className="text-sm">💸</span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{exp.payee}</p>
                                            <p className="text-xs text-muted-foreground">{exp.category}</p>
                                        </div>
                                    </div>
                                    <p className="font-medium text-sm text-rose-500">
                                        -{formatCurrency(exp.amount)}
                                    </p>
                                </div>
                            ))}
                            {summary.recentExpenses.length === 0 && (
                                <p className="text-center text-muted-foreground py-4">No recent expenses</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
