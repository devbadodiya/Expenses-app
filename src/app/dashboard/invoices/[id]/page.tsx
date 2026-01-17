"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Printer, Send, Save, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";

export default function InvoiceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const invoiceId = params.id as Id<"invoices">;

    const invoice = useQuery(api.invoices.getById, { id: invoiceId });
    const updateInvoice = useMutation(api.invoices.update);
    const sendInvoice = useMutation(api.invoices.sendInvoice);

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>(null);
    const componentRef = useRef(null);

    useEffect(() => {
        if (invoice && !formData) {
            setFormData(invoice);
        }
    }, [invoice]);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
    });

    const handleSave = async () => {
        if (!formData) return;
        try {
            await updateInvoice({
                id: invoiceId,
                number: formData.number,
                customerName: formData.customerName,
                date: formData.date,
                dueDate: formData.dueDate,
                items: formData.items,
                totalAmount: formData.totalAmount, // Ensure total is saved!
                paymentInfo: formData.paymentInfo,
                notes: formData.notes,
                status: formData.status, // save status if changed in edit mode
            });
            setIsEditing(false);
            // Optional: Show toast
        } catch (error) {
            console.error("Failed to save", error);
        }
    };

    const updateItem = (index: number, field: string, value: any) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };

        // Auto-calc amount
        if (field === 'quantity' || field === 'unitPrice') {
            newItems[index].amount = newItems[index].quantity * newItems[index].unitPrice;
        }

        // Recalculate total
        const newTotal = newItems.reduce((sum, item) => sum + item.amount, 0);

        setFormData({ ...formData, items: newItems, totalAmount: newTotal });
    };

    const addItem = () => {
        const newItems = [...formData.items, { description: "New Item", quantity: 1, unitPrice: 0, amount: 0 }];
        setFormData({ ...formData, items: newItems });
    };

    const removeItem = (index: number) => {
        const newItems = formData.items.filter((_: any, i: number) => i !== index);
        const newTotal = newItems.reduce((sum: any, item: any) => sum + item.amount, 0);
        setFormData({ ...formData, items: newItems, totalAmount: newTotal });
    };

    if (invoice === undefined || !formData) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-black border-t-transparent"></div>
            </div>
        );
    }

    if (invoice === null) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-4">
                <h2 className="text-xl font-bold">Invoice not found</h2>
                <button onClick={() => router.back()} className="text-sm underline">Go back</button>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-5xl space-y-8 p-8">
            {/* Header Actions */}
            <div className="flex items-center justify-between no-print sticky top-4 z-50 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-gray-200 shadow-sm">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                <div className="flex items-center gap-3">
                    {!isEditing && (
                        <select
                            value={formData.status}
                            onChange={(e) => {
                                setFormData({ ...formData, status: e.target.value });
                                updateInvoice({ id: invoiceId, status: e.target.value });
                            }}
                            className={`px-3 py-2 rounded-lg text-sm font-bold border-none cursor-pointer focus:ring-0 appearance-none
                                ${formData.status === 'paid' ? 'bg-green-100 text-green-700' :
                                    formData.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}
                            `}
                        >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="overdue">Overdue</option>
                        </select>
                    )}

                    {!isEditing ? (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                        >
                            Edit
                        </button>
                    ) : (
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
                        >
                            <Save size={16} />
                            Save
                        </button>
                    )}

                    <div className="h-6 w-px bg-gray-300 mx-2"></div>

                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <Printer size={16} />
                        Print
                    </button>
                    <button
                        onClick={async () => {
                            const email = window.prompt("Enter email address to send invoice to:", "client@example.com");
                            if (!email) return;

                            try {
                                await sendInvoice({ id: invoiceId, toEmail: email });
                                alert(`Invoice sent to ${email}!`);
                            } catch (error) {
                                console.error(error);
                                alert("Failed to send invoice.");
                            }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
                    >
                        <Send size={16} />
                        Send
                    </button>
                </div>
            </div>

            {/* Invoice Preview Card */}
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden print:shadow-none print:border-0 print:rounded-none">

                {/* Printable Area */}
                <div ref={componentRef} className="p-8 md:p-12 print:p-0 bg-white min-h-[800px]">

                    {/* Invoice Header */}
                    <div className="flex justify-between items-start mb-16">
                        <div>
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-bold">F</div>
                                <span className="text-xl font-bold tracking-tight">Flowly</span>
                            </div>
                            <div className="text-sm text-gray-500 space-y-1">
                                <input className="bg-transparent border-none p-0 w-full placeholder-gray-300 focus:ring-0" defaultValue="123 Business Street" />
                                <input className="bg-transparent border-none p-0 w-full placeholder-gray-300 focus:ring-0" defaultValue="San Francisco, CA 94107" />
                                <input className="bg-transparent border-none p-0 w-full placeholder-gray-300 focus:ring-0" defaultValue="United States" />
                            </div>
                        </div>
                        <div className="text-right">
                            <h1 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h1>
                            <div className="flex items-center justify-end gap-1 text-gray-500 font-mono">
                                <span>#</span>
                                {isEditing ? (
                                    <input
                                        value={formData.number}
                                        onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                        className="bg-gray-50 border border-gray-200 rounded px-2 py-1 w-24 text-right focus:outline-none focus:border-black"
                                    />
                                ) : (
                                    <span>{formData.number}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bill To / Details Grid */}
                    <div className="grid grid-cols-12 gap-8 mb-16">
                        <div className="col-span-6">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Bill To</h3>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <input
                                        value={formData.customerName}
                                        onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                        className="w-full text-lg font-medium bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                        placeholder="Customer Name"
                                    />
                                    <textarea
                                        className="w-full text-sm bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black resize-none"
                                        rows={2}
                                        placeholder="Customer Address / Email"
                                    />
                                </div>
                            ) : (
                                <>
                                    <div className="text-gray-900 font-medium text-lg mb-2">{formData.customerName}</div>
                                    <div className="text-sm text-gray-500 space-y-1">
                                        <p>Attn: Accounts Payable</p>
                                        <p>customer@example.com</p>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="col-span-6 grid grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Issue Date</h3>
                                {isEditing ? (
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                    />
                                ) : (
                                    <p className="font-mono">{format(new Date(formData.date), "MMM dd, yyyy")}</p>
                                )}
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Due Date</h3>
                                {isEditing ? (
                                    <input
                                        type="date"
                                        value={formData.dueDate}
                                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                        className="w-full font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                    />
                                ) : (
                                    <p className="font-mono">{format(new Date(formData.dueDate), "MMM dd, yyyy")}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="mb-12">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-widest w-[50%]">Item Description</th>
                                    <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Qty</th>
                                    <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Price</th>
                                    <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Amount</th>
                                    {isEditing && <th className="py-3 w-10"></th>}
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {formData.items.map((item: any, i: number) => (
                                    <tr key={i} className="border-b border-gray-100 last:border-0 group">
                                        <td className="py-4 font-medium text-gray-900">
                                            {isEditing ? (
                                                <input
                                                    value={item.description}
                                                    onChange={(e) => updateItem(i, 'description', e.target.value)}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                                />
                                            ) : item.description}
                                        </td>
                                        <td className="py-4 text-right text-gray-600 tabular-nums">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))}
                                                    className="w-20 text-right bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                                />
                                            ) : item.quantity}
                                        </td>
                                        <td className="py-4 text-right text-gray-600 tabular-nums">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={item.unitPrice}
                                                    onChange={(e) => updateItem(i, 'unitPrice', Number(e.target.value))}
                                                    className="w-24 text-right bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black"
                                                />
                                            ) : `$${item.unitPrice.toFixed(2)}`}
                                        </td>
                                        <td className="py-4 text-right text-gray-900 font-medium tabular-nums">
                                            ${item.amount.toFixed(2)}
                                        </td>
                                        {isEditing && (
                                            <td className="py-4 text-center">
                                                <button
                                                    onClick={() => removeItem(i)}
                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {isEditing && (
                            <button
                                onClick={addItem}
                                className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                            >
                                <Plus size={16} />
                                Add Line Item
                            </button>
                        )}
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end mb-16">
                        <div className="w-1/3 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="font-medium tabular-nums">${formData.totalAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Tax (0%)</span>
                                <span className="font-medium tabular-nums">$0.00</span>
                            </div>
                            <div className="h-px bg-gray-200 my-2"></div>
                            <div className="flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="tabular-nums">${formData.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-gray-100 pt-8 no-break-inside">
                        <h4 className="font-bold text-sm mb-2">Payment Instructions</h4>
                        <div className="flex justify-between items-start text-sm text-gray-500 gap-8">
                            <div className="flex-1">
                                {isEditing ? (
                                    <textarea
                                        value={formData.paymentInfo || ""}
                                        onChange={(e) => setFormData({ ...formData, paymentInfo: e.target.value })}
                                        className="w-full h-24 bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black resize-none font-mono text-xs"
                                        placeholder="Bank Name: Mercury Bank&#10;Account: 1234567890&#10;Routing: 987654321"
                                    />
                                ) : (
                                    <p className="whitespace-pre-line leading-relaxed">
                                        {formData.paymentInfo || "Bank: Mercury Bank\nAccount: 1234567890\nRouting: 987654321"}
                                    </p>
                                )}
                            </div>
                            <div className="text-right flex-1">
                                {isEditing ? (
                                    <textarea
                                        value={formData.notes || ""}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="w-full h-24 bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-black resize-none text-right"
                                        placeholder="Thank you for your business.&#10;Flowly Finance Inc."
                                    />
                                ) : (
                                    <p className="whitespace-pre-line leading-relaxed">
                                        {formData.notes || "Thank you for your business.\nFlowly Finance Inc."}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
