"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated } from "convex/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
    const { signIn } = useAuthActions();
    const router = useRouter();
    const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        try {
            if (mode === "signUp") {
                await signIn("password", { email, password, name, flow: "signUp" });
                setSuccess("Account created successfully! Redirecting...");
                setTimeout(() => {
                    router.push("/dashboard");
                }, 1500);
            } else {
                await signIn("password", { email, password, flow: "signIn" });
                router.push("/dashboard");
            }
        } catch (err: any) {
            // Parse the error message for better UX
            const errorMessage = err.message || "";
            if (errorMessage.includes("@cosverse.ai")) {
                setError("Access restricted: Only @cosverse.ai email addresses are allowed to sign up.");
            } else if (errorMessage.includes("Invalid password") || errorMessage.includes("password")) {
                setError("Invalid email or password. Please try again.");
            } else if (errorMessage.includes("User not found") || errorMessage.includes("not found")) {
                setError("No account found with this email. Please sign up first.");
            } else {
                setError("Authentication failed. Please check your credentials and try again.");
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Authenticated>
                <RedirectToDashboard />
            </Authenticated>

            <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
                <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-2xl font-bold text-center mb-2 text-gray-900">
                        {mode === "signIn" ? "Welcome Back" : "Create Account"}
                    </h2>
                    <p className="text-center text-gray-500 mb-6">
                        {mode === "signIn"
                            ? "Sign in to your accounting dashboard"
                            : "Get started with your free account"}
                    </p>

                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 text-sm">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === "signUp" && (
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium mb-1 text-gray-700">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="John Doe"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        )}

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium mb-1 text-gray-700">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="name@company.com"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium mb-1 text-gray-700">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                minLength={6}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || !!success}
                            className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading
                                ? "Please wait..."
                                : mode === "signIn" ? "Sign In" : "Create Account"}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        {mode === "signIn" ? (
                            <p className="text-gray-600">
                                Don't have an account?{" "}
                                <button
                                    onClick={() => {
                                        setMode("signUp");
                                        setError(null);
                                        setSuccess(null);
                                    }}
                                    className="text-blue-600 hover:underline font-medium"
                                >
                                    Sign up
                                </button>
                            </p>
                        ) : (
                            <p className="text-gray-600">
                                Already have an account?{" "}
                                <button
                                    onClick={() => {
                                        setMode("signIn");
                                        setError(null);
                                        setSuccess(null);
                                    }}
                                    className="text-blue-600 hover:underline font-medium"
                                >
                                    Sign in
                                </button>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function RedirectToDashboard() {
    const router = useRouter();
    useEffect(() => {
        router.push("/dashboard");
    }, [router]);
    return (
        <div className="flex min-h-screen items-center justify-center">
            <p>Already logged in. Redirecting...</p>
        </div>
    );
}
