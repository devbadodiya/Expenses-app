import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
    ...authTables,

    // Financial Accounts (e.g., Bank, Credit Card, Cash)
    accounts: defineTable({
        userId: v.id("users"),
        name: v.string(), // e.g., "Chase Business"
        type: v.string(), // "bank", "credit", "cash"
        balance: v.number(),
        currency: v.string(), // "USD", "INR"
    }).index("by_user", ["userId"]),

    // Application Users (Extended Profile data if needed, but 'users' from authTables handles basics)
    // We can extend the 'users' table schema or create a separate 'profiles' table if we want to keep it clean.
    // For now, we'll rely on the default 'users' table from authTables and store extra data there if permitted,
    // or just link by userId.

    // Invoices (Receivables)
    invoices: defineTable({
        userId: v.id("users"),
        number: v.string(),
        customerId: v.optional(v.id("customers")),
        customerName: v.string(),
        date: v.string(), // ISO date string
        dueDate: v.string(),
        status: v.string(), // "draft", "sent", "paid", "overdue"
        totalAmount: v.number(),
        currency: v.string(),
        items: v.array(v.object({
            description: v.string(),
            quantity: v.number(),
            unitPrice: v.number(),
            amount: v.number(),
        })),
        fileId: v.optional(v.id("_storage")), // PDF/Image stored in Convex Storage
        paymentInfo: v.optional(v.string()), // Bank details etc
        notes: v.optional(v.string()), // Thank you message etc
    }).index("by_user", ["userId"])
        .index("by_status", ["userId", "status"]),

    // Expenses (Payables)
    expenses: defineTable({
        userId: v.id("users"),
        accountId: v.optional(v.id("accounts")),
        date: v.string(),
        payee: v.string(),
        category: v.string(),
        amount: v.number(),
        currency: v.string(),
        description: v.optional(v.string()), // Added description field
        receiptId: v.optional(v.id("_storage")), // Receipt image
        isRecurring: v.optional(v.boolean()),
    }).index("by_user", ["userId"])
        .index("by_category", ["userId", "category"])
        .index("by_date", ["userId", "date"]),

    // Recurring Payments (Subscriptions)
    recurring_payments: defineTable({
        userId: v.id("users"),
        name: v.string(), // e.g., "Netflix", "AWS"
        amount: v.number(),
        currency: v.string(),
        interval: v.string(), // "monthly", "yearly", "weekly"
        nextDueDate: v.string(),
        active: v.boolean(),
    }).index("by_user", ["userId"]),

    // Customers/Clients
    customers: defineTable({
        userId: v.id("users"),
        name: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    }).index("by_user", ["userId"]),

    // Vendors (Global & Private)
    vendors: defineTable({
        userId: v.optional(v.id("users")), // null = Global, set = Private
        name: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        category: v.optional(v.string()), // e.g. "Software", "Office Supplies"
        logo: v.optional(v.string()),
    }).index("by_user", ["userId"])
        .index("by_name", ["name"]),

    // Notifications
    notifications: defineTable({
        userId: v.id("users"),
        type: v.string(), // "expense_created", "invoice_created", "payment_due", etc.
        title: v.string(),
        message: v.string(),
        read: v.boolean(),
        createdAt: v.number(), // timestamp
    }).index("by_user", ["userId"])
        .index("by_user_unread", ["userId", "read"]),
});
