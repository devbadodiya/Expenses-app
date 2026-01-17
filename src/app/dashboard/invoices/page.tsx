"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import Link from "next/link";

export default function InvoicesPage() {
    const invoices = useQuery(api.invoices.get);
    const deleteInvoice = useMutation(api.invoices.remove);

    const handleDelete = async (id: any) => {
        if (confirm("Delete this invoice?")) {
            await deleteInvoice({ id });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Invoices</h2>
                <Button>
                    <Link href="/dashboard/invoices/new">Create Invoice</Link>
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Invoices</CardTitle>
                </CardHeader>
                <CardContent>
                    {!invoices ? (
                        <div className="p-4 text-center">Loading...</div>
                    ) : invoices.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            No invoices found. Create one to get started.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-3">Invoice #</th>
                                        <th className="px-6 py-3">Customer</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3 text-right">Amount</th>
                                        <th className="px-6 py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.map((invoice) => (
                                        <tr
                                            key={invoice._id}
                                            className="border-b bg-white hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-4 font-medium">{invoice.number}</td>
                                            <td className="px-6 py-4">{invoice.customerName}</td>
                                            <td className="px-6 py-4">{invoice.date}</td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-2 py-1 rounded text-xs font-semibold ${invoice.status === "paid"
                                                        ? "bg-green-100 text-green-800"
                                                        : invoice.status === "pending"
                                                            ? "bg-yellow-100 text-yellow-800"
                                                            : "bg-gray-100 text-gray-800"
                                                        }`}
                                                >
                                                    {invoice.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {invoice.currency} {invoice.totalAmount.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-center space-x-2">
                                                <Link
                                                    href={`/dashboard/invoices/${invoice._id}`}
                                                    className="text-blue-500 hover:text-blue-700 text-xs font-bold"
                                                >
                                                    👁️ View
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(invoice._id)}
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
