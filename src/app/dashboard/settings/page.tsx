"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Camera, Save, Check, Loader2 } from "lucide-react";

export default function SettingsPage() {
    const user = useQuery(api.users.get);
    const updateUser = useMutation(api.users.update);
    const generateUploadUrl = useMutation(api.users.generateUploadUrl);

    const [name, setName] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Sync name from user query (reactive!)
    useEffect(() => {
        if (user) {
            setName(user.name || "");
        }
    }, [user]);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateUser({ name });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            console.error("Failed to save:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            alert("Please upload an image file");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be less than 5MB");
            return;
        }

        setUploading(true);
        try {
            // Get upload URL
            const uploadUrl = await generateUploadUrl();

            // Upload the file
            const result = await fetch(uploadUrl, {
                method: "POST",
                headers: { "Content-Type": file.type },
                body: file,
            });

            const { storageId } = await result.json();

            // Update user with new avatar
            await updateUser({ image: storageId });
        } catch (error) {
            console.error("Failed to upload avatar:", error);
            alert("Failed to upload avatar. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    if (!user) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="h-8 w-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded mb-8" />
                <div className="h-64 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account settings</p>
            </div>

            {/* Profile Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-6">
                        <div className="relative">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt="Avatar"
                                    className="w-20 h-20 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                                    {name?.charAt(0).toUpperCase() || "U"}
                                </div>
                            )}
                            <button
                                onClick={handleAvatarClick}
                                disabled={uploading}
                                className="absolute bottom-0 right-0 w-8 h-8 bg-white dark:bg-gray-800 rounded-full shadow-md border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                            >
                                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">{name || "User"}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Click the camera to change your photo</p>
                        </div>
                    </div>

                    {/* Name Input */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            <User size={16} />
                            Full Name
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                        />
                    </div>

                    {/* Email (readonly) */}
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            <Mail size={16} />
                            Email
                        </label>
                        <Input
                            value={user.email || ""}
                            disabled
                            className="bg-gray-50 dark:bg-gray-800/50 dark:border-gray-700 dark:text-gray-400"
                        />
                        <p className="text-xs text-gray-400 dark:text-gray-500">Email cannot be changed</p>
                    </div>

                    {/* Save Button */}
                    <div className="pt-4">
                        <Button onClick={handleSave} disabled={saving || name === user.name}>
                            {saved ? (
                                <>
                                    <Check size={16} className="mr-2" />
                                    Saved!
                                </>
                            ) : saving ? (
                                <>
                                    <Loader2 size={16} className="mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={16} className="mr-2" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200 dark:border-red-900">
                <CardHeader>
                    <CardTitle className="text-lg text-red-600 dark:text-red-400">Danger Zone</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Delete Account</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Permanently delete your account and all data</p>
                        </div>
                        <Button variant="destructive" size="sm">
                            Delete Account
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
