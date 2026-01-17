"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState } from "react";

export default function AccountsPage() {
    const accounts = useQuery(api.accounts.get);
    const createAccount = useMutation(api.accounts.create);
    const removeAccount = useMutation(api.accounts.remove);

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        type: "bank",
        balance: "",
        currency: "USD",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createAccount({
                ...formData,
                balance: parseFloat(formData.balance) || 0,
            });
            setFormData({ name: "", type: "bank", balance: "", currency: "USD" });
            setShowForm(false);
        } catch (error) {
            console.error(error);
            alert("Failed to create account");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
        }).format(amount);
    };

    const getAccountIcon = (type: string) => {
        switch (type) {
            case "bank": return "🏦";
            case "credit": return "💳";
            case "cash": return "💵";
            default: return "💰";
        }
    };

    const totalBalance = accounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Accounts</h2>
                <Button onClick={() => setShowForm(!showForm)}>
                    {showForm ? "Cancel" : "Add Account"}
                </Button>
            </div>

            {/* Add Account Form */}
            {showForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>New Account</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="text-sm font-medium">Account Name</label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="e.g. Chase Business"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Type</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="bank">Bank Account</option>
                                    <option value="credit">Credit Card</option>
                                    <option value="cash">Cash</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium">Balance</label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.balance}
                                    onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                                    required
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="flex items-end">
                                <Button type="submit" disabled={loading} className="w-full">
                                    {loading ? "Adding..." : "Add Account"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Total Balance */}
            <Card className="bg-gradient-to-r from-green-500 to-teal-600 text-white">
                <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm opacity-80">Total Balance</p>
                            <p className="text-4xl font-bold">{formatCurrency(totalBalance, "USD")}</p>
                        </div>
                        <span className="text-6xl opacity-20">🏦</span>
                    </div>
                </CardContent>
            </Card>

            {/* Accounts Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {!accounts ? (
                    <p>Loading...</p>
                ) : accounts.length === 0 ? (
                    <p className="col-span-full text-muted-foreground">
                        No accounts added yet. Add one to track your balances.
                    </p>
                ) : (
                    accounts.map((account) => (
                        <Card key={account._id}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <span className="text-2xl">{getAccountIcon(account.type)}</span>
                                    {account.name}
                                </CardTitle>
                                <span className="text-xs text-muted-foreground uppercase bg-secondary px-2 py-1 rounded">
                                    {account.type}
                                </span>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold mb-4">
                                    {formatCurrency(account.balance, account.currency)}
                                </div>
                                <button
                                    onClick={() => {
                                        if (confirm("Delete this account?")) {
                                            removeAccount({ id: account._id });
                                        }
                                    }}
                                    className="text-xs text-red-500 hover:underline"
                                >
                                    Delete Account
                                </button>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
