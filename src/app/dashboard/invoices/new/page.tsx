"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface InvoiceItem {
    description: string;
    quantity: number;
    unitPrice: number;
}

export default function NewInvoicePage() {
    const router = useRouter();
    const createInvoice = useMutation(api.invoices.create);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        number: `INV-${Date.now()}`, // Simple auto-gen
        customerName: "",
        date: new Date().toISOString().split("T")[0],
        dueDate: "",
        status: "pending",
    });

    const [items, setItems] = useState<InvoiceItem[]>([
        { description: "", quantity: 1, unitPrice: 0 },
    ]);

    const handleItemChange = (index: number, field: keyof InvoiceItem, value: string | number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { description: "", quantity: 1, unitPrice: 0 }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createInvoice({
                ...formData,
                currency: "USD",
                totalAmount: calculateTotal(),
                items: items.map(item => ({
                    ...item,
                    amount: item.quantity * item.unitPrice
                })),
                fileId: undefined, // File upload to be implemented
            });
            router.push("/dashboard/invoices");
        } catch (error) {
            console.error(error);
            alert("Failed to create invoice");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">New Invoice</h2>
                <Button variant="outline" type="button">
                    <Link href="/dashboard/invoices">Cancel</Link>
                </Button>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Invoice Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Invoice Number</label>
                                <Input
                                    value={formData.number}
                                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Customer Name</label>
                                <Input
                                    value={formData.customerName}
                                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Date</label>
                                <Input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Due Date</label>
                                <Input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Line Items */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium">Items</h3>
                                <Button type="button" variant="secondary" size="sm" onClick={addItem}>
                                    + Add Item
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {items.map((item, index) => (
                                    <div key={index} className="flex gap-2 items-end">
                                        <div className="flex-1">
                                            <Input
                                                placeholder="Description"
                                                value={item.description}
                                                onChange={(e) => handleItemChange(index, "description", e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="w-24">
                                            <Input
                                                type="number"
                                                placeholder="Qty"
                                                value={item.quantity}
                                                onChange={(e) => handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)}
                                                required
                                                min="1"
                                            />
                                        </div>
                                        <div className="w-32">
                                            <Input
                                                type="number"
                                                placeholder="Price"
                                                value={item.unitPrice}
                                                onChange={(e) => handleItemChange(index, "unitPrice", parseFloat(e.target.value) || 0)}
                                                required
                                                min="0"
                                                step="0.01"
                                            />
                                        </div>
                                        <div className="w-32 text-right p-2 font-medium">
                                            ${(item.quantity * item.unitPrice).toFixed(2)}
                                        </div>
                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(index)} className="text-red-500">
                                            ✕
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end text-xl font-bold pt-4 border-t">
                                Total: ${calculateTotal().toFixed(2)}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={loading} size="lg">
                                {loading ? "Creating..." : "Create Invoice"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
