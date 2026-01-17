"use client";

import { Button } from "@/components/ui/button";
import { Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMutation, useAction, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Id } from "../../../../../convex/_generated/dataModel";


export default function NewExpensePage() {
    const router = useRouter();
    const vendors = useQuery(api.vendors.get);
    const createExpense = useMutation(api.expenses.create);
    const generateUploadUrl = useMutation(api.expenses.generateUploadUrl);
    const categorizeExpense = useAction(api.ai.categorizeExpense);
    const analyzeReceipt = useAction(api.ai.analyzeReceipt);

    const [loading, setLoading] = useState(false);
    const [categorizing, setCategorizing] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [uploadedFileId, setUploadedFileId] = useState<Id<"_storage"> | null>(null);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showVendorSuggestions, setShowVendorSuggestions] = useState(false);

    const [formData, setFormData] = useState({
        payee: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        category: "",
        description: "",
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Supported file types
        const validTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "application/pdf",
        ];

        if (!validTypes.includes(file.type)) {
            alert("Please upload an image (JPEG, PNG, WebP, GIF) or PDF file");
            return;
        }

        setFileName(file.name);
        setUploadedFile(file);
        setAnalyzing(true);

        try {
            // Convert file to base64 for AI analysis
            const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const result = reader.result as string;
                    const base64Data = result.split(",")[1];
                    resolve(base64Data);
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });

            // Call Gemini to analyze the document
            const result = await analyzeReceipt({
                fileBase64: base64,
                mimeType: file.type,
            });

            if (result.error) {
                alert("Could not analyze document. Please fill in manually.");
                console.error(result);
            } else {
                // Auto-fill the form with extracted data
                setFormData({
                    payee: result.payee || formData.payee,
                    amount: result.amount?.toString() || formData.amount,
                    date: result.date || formData.date,
                    category: result.category || formData.category,
                    description: result.description || formData.description,
                });
            }
        } catch (error) {
            console.error(error);
            alert("Failed to analyze document. Please fill in manually.");
        } finally {
            setAnalyzing(false);
        }
    };

    const handleAICategorize = async () => {
        if (!formData.payee || !formData.amount) {
            alert("Please enter payee and amount first");
            return;
        }

        setCategorizing(true);
        try {
            const suggestedCategory = await categorizeExpense({
                payee: formData.payee,
                description: formData.description || undefined,
                amount: parseFloat(formData.amount) || 0,
            });
            setFormData({ ...formData, category: suggestedCategory });
        } catch (error) {
            console.error(error);
            alert("AI categorization failed. Please enter category manually.");
        } finally {
            setCategorizing(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let receiptId: Id<"_storage"> | undefined = undefined;

            // Upload file to Convex Storage if one was selected
            if (uploadedFile) {
                const uploadUrl = await generateUploadUrl();
                const result = await fetch(uploadUrl, {
                    method: "POST",
                    headers: { "Content-Type": uploadedFile.type },
                    body: uploadedFile,
                });
                const { storageId } = await result.json();
                receiptId = storageId;
            }

            await createExpense({
                ...formData,
                amount: parseFloat(formData.amount),
                currency: "USD",
                isRecurring: false,
                receiptId,
            });
            router.push("/dashboard/expenses");
        } catch (error) {
            console.error(error);
            alert("Failed to create expense");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">New Expense</h2>
                <Button variant="outline" type="button">
                    <Link href="/dashboard/expenses">Cancel</Link>
                </Button>
            </div>

            <Card>
                <CardContent className="pt-6">
                    {/* Document Upload Section */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-semibold text-blue-900">📸 AI Document Scanner</h4>
                                <p className="text-sm text-blue-700">
                                    Upload a receipt, invoice, or PDF - AI will auto-fill the form
                                </p>
                                {fileName && (
                                    <p className="text-xs text-green-600 mt-1">✅ {fileName} (will be saved)</p>
                                )}
                            </div>
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*,.pdf"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={analyzing}
                                >
                                    {analyzing ? "🔄 Analyzing..." : "📎 Upload File"}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="col-span-2 relative">
                                <label className="text-sm font-medium">Payee / Merchant</label>
                                <Input
                                    value={formData.payee}
                                    onChange={(e) => {
                                        setFormData({ ...formData, payee: e.target.value });
                                        setShowVendorSuggestions(true);
                                    }}
                                    onFocus={() => setShowVendorSuggestions(true)}
                                    onBlur={() => setTimeout(() => setShowVendorSuggestions(false), 200)} // Delay to allow click
                                    required
                                    placeholder="e.g. Uber, Amazon, Starbucks"
                                />
                                {/* Vendor Suggestions Dropdown */}
                                {showVendorSuggestions && formData.payee && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {vendors?.filter(v => v.name.toLowerCase().includes(formData.payee.toLowerCase()))
                                            .map((vendor) => (
                                                <div
                                                    key={vendor._id}
                                                    className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center justify-between group"
                                                    onClick={() => {
                                                        setFormData({
                                                            ...formData,
                                                            payee: vendor.name,
                                                            category: vendor.category || formData.category
                                                        });
                                                        setShowVendorSuggestions(false);
                                                    }}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center overflow-hidden text-gray-400">
                                                            <Building2 className="w-3.5 h-3.5" />
                                                        </div>
                                                        <span className="font-medium text-sm">{vendor.name}</span>
                                                    </div>
                                                    {vendor.category && (
                                                        <span className="text-xs text-gray-400 group-hover:text-gray-600">{vendor.category}</span>
                                                    )}
                                                </div>
                                            ))}
                                        {/* Show "Create new" if no match? Optional for now */}
                                    </div>
                                )}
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
                                <label className="text-sm font-medium">Date</label>
                                <Input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-medium">Category</label>
                                <div className="flex gap-2">
                                    <Input
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        required
                                        placeholder="e.g. Travel, Office Supplies, Meals"
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={handleAICategorize}
                                        disabled={categorizing}
                                    >
                                        {categorizing ? "🤖 Thinking..." : "🤖 AI Suggest"}
                                    </Button>
                                </div>
                            </div>

                            <div className="col-span-2">
                                <label className="text-sm font-medium">Description (Optional)</label>
                                <Input
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Client lunch, Flight to NY"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={loading} size="lg">
                                {loading ? "Saving..." : "Save Expense"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
