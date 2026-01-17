"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewRecurringPage() {
    const router = useRouter();
    const createPayment = useMutation(api.recurring.create);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        amount: "",
        interval: "monthly",
        nextDueDate: new Date().toISOString().split("T")[0],
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createPayment({
                ...formData,
                amount: parseFloat(formData.amount),
                currency: "USD",
                active: true,
            });
            router.push("/dashboard/recurring");
        } catch (error) {
            console.error(error);
            alert("Failed to create subscription");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">New Subscription</h2>
                <Button variant="outline" type="button">
                    <Link href="/dashboard/recurring">Cancel</Link>
                </Button>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-sm font-medium">Service Name</label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="e.g. Netflix, Adobe Creative Cloud"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium">Amount</label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    required
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium">Interval</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    value={formData.interval}
                                    onChange={(e) => setFormData({ ...formData, interval: e.target.value })}
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-medium">Next Billing Date</label>
                                <Input
                                    type="date"
                                    value={formData.nextDueDate}
                                    onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                                    required
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    Reminder emails will be sent 3 days before this date.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={loading} size="lg">
                                {loading ? "Saving..." : "Start Tracking"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
