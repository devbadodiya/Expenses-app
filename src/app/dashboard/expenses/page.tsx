"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import Link from "next/link";

export default function ExpensesPage() {
    const expenses = useQuery(api.expenses.get);
    const deleteExpense = useMutation(api.expenses.remove);

    const handleDelete = async (id: any) => {
        if (confirm("Delete this expense?")) {
            await deleteExpense({ id });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Expenses</h2>
                <Button>
                    <Link href="/dashboard/expenses/new">Add Expense</Link>
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    {!expenses ? (
                        <div className="p-4 text-center">Loading...</div>
                    ) : expenses.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            No expenses recorded. Add one to track your spending.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Payee</th>
                                        <th className="px-6 py-3">Category</th>
                                        <th className="px-6 py-3">Description</th>
                                        <th className="px-6 py-3 text-right">Amount</th>
                                        <th className="px-6 py-3 text-center">Receipt</th>
                                        <th className="px-6 py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {expenses.map((expense) => (
                                        <tr
                                            key={expense._id}
                                            className="border-b bg-white hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-4">{expense.date}</td>
                                            <td className="px-6 py-4 font-medium">{expense.payee}</td>
                                            <td className="px-6 py-4">
                                                <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-1 rounded">
                                                    {expense.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-muted-foreground truncate max-w-[200px]">
                                                {expense.description || "-"}
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium text-red-600">
                                                {expense.currency} {expense.amount.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {expense.receiptUrl ? (
                                                    <a
                                                        href={expense.receiptUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-primary hover:underline"
                                                    >
                                                        📎 View
                                                    </a>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => handleDelete(expense._id)}
                                                    className="text-red-500 hover:text-red-700 text-xs"
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
