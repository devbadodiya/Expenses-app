"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import Link from "next/link";
import { useState } from "react";

export default function RecurringPage() {
    const payments = useQuery(api.recurring.get);
    const toggleActive = useMutation(api.recurring.toggleActive);
    const removePayment = useMutation(api.recurring.remove);

    // Helper for simple dates
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString(undefined, {
            month: "short", day: "numeric", year: "numeric"
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Recurring Payments</h2>
                <Button>
                    <Link href="/dashboard/recurring/new">Add Subscription</Link>
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {!payments ? (
                    <p>Loading...</p>
                ) : payments.length === 0 ? (
                    <p className="col-span-full text-muted-foreground">No recurring payments set up.</p>
                ) : (
                    payments.map((payment) => (
                        <Card key={payment._id} className={payment.active ? "" : "opacity-60 grayscale"}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-base font-semibold">{payment.name}</CardTitle>
                                <span className="text-muted-foreground text-xs uppercase border px-2 rounded">
                                    {payment.interval}
                                </span>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold mb-2">
                                    {payment.currency} {payment.amount.toFixed(2)}
                                </div>
                                <p className="text-xs text-muted-foreground mb-4">
                                    Next due: {formatDate(payment.nextDueDate)}
                                </p>

                                <div className="flex justify-between items-center mt-4 border-t pt-4">
                                    <label className="text-sm flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={payment.active}
                                            onChange={() => toggleActive({ id: payment._id, active: !payment.active })}
                                            className="rounded border-gray-300"
                                        />
                                        Active
                                    </label>
                                    <button
                                        onClick={() => {
                                            if (confirm("Are you sure?")) removePayment({ id: payment._id });
                                        }}
                                        className="text-xs text-red-500 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
