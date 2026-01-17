"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Plus, Search, MapPin, Globe, User, Edit2, Trash2, Building2 } from "lucide-react";
import { useState } from "react";
import { Id } from "../../../../convex/_generated/dataModel";


export default function VendorsPage() {
    const vendors = useQuery(api.vendors.get);
    const createVendor = useMutation(api.vendors.create);
    const updateVendor = useMutation(api.vendors.update);
    const deleteVendor = useMutation(api.vendors.remove);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [editingVendor, setEditingVendor] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: "",
        category: "",
        email: "",
        phone: "",
        address: "",
        logo: "",
    });

    const filteredVendors = vendors?.filter(v =>
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingVendor) {
                await updateVendor({
                    id: editingVendor._id,
                    ...formData,
                });
            } else {
                await createVendor(formData);
            }
            setIsDialogOpen(false);
            setEditingVendor(null);
            setFormData({ name: "", category: "", email: "", phone: "", address: "", logo: "" });
        } catch (error) {
            console.error("Failed to save vendor:", error);
            alert("Failed to save vendor");
        }
    };

    const handleEdit = (vendor: any) => {
        setEditingVendor(vendor);
        setFormData({
            name: vendor.name,
            category: vendor.category || "",
            email: vendor.email || "",
            phone: vendor.phone || "",
            address: vendor.address || "",
            logo: vendor.logo || "",
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: Id<"vendors">) => {
        if (confirm("Are you sure you want to delete this vendor?")) {
            await deleteVendor({ id });
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Vendors</h1>
                    <p className="text-gray-500 mt-1">Manage global and private vendors for your expenses.</p>
                </div>
                <button
                    onClick={() => {
                        setEditingVendor(null);
                        setFormData({ name: "", category: "", email: "", phone: "", address: "", logo: "" });
                        setIsDialogOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-sm"
                >
                    <Plus size={18} />
                    Add Vendor
                </button>
            </div>

            {/* Filters */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Search vendors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                />
            </div>

            {/* Vendors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVendors === undefined ? (
                    // Loading skeletons
                    [...Array(6)].map((_, i) => (
                        <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse"></div>
                    ))
                ) : filteredVendors.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        No vendors found. Add one to get started!
                    </div>
                ) : (
                    filteredVendors.map((vendor) => (
                        <div key={vendor._id} className="group bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-black/5 transition-all duration-300 relative">
                            {/* Actions for private vendors */}
                            {vendor.userId && (
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleEdit(vendor)}
                                        className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-50 rounded-lg transition-colors"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(vendor._id)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )}

                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-12 h-12 bg-white border border-gray-100 rounded-xl flex items-center justify-center shadow-sm overflow-hidden p-2 text-gray-400">
                                    <Building2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-gray-900">{vendor.name}</h3>
                                        {!vendor.userId && (
                                            <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-bold uppercase tracking-wider rounded">Global</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500">{vendor.category || "Uncategorized"}</p>
                                </div>
                            </div>

                            <div className="space-y-2 text-sm text-gray-600">
                                {vendor.address && (
                                    <div className="flex items-center gap-2">
                                        <MapPin size={14} className="text-gray-400" />
                                        <span className="truncate">{vendor.address}</span>
                                    </div>
                                )}
                                {vendor.email && (
                                    <div className="flex items-center gap-2">
                                        <Globe size={14} className="text-gray-400" />
                                        <span className="truncate">{vendor.email}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            {isDialogOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-6">
                        <h2 className="text-xl font-bold mb-6">{editingVendor ? "Edit Vendor" : "Add Vendor"}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                                <input
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
                                    placeholder="e.g. Acme Corp"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                                <input
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
                                    placeholder="e.g. Software, Office"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
                                        placeholder="vendor@example.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                                    <input
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
                                        placeholder="+1 (555) 000-0000"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Address</label>
                                <textarea
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors resize-none"
                                    rows={3}
                                    placeholder="Full address..."
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsDialogOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-black transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-black text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors"
                                >
                                    {editingVendor ? "Save Changes" : "Create Vendor"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
