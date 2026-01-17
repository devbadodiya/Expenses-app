import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

// Get ALL expenses (shared team data)
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        // Get ALL expenses (shared across team)
        const expenses = await ctx.db
            .query("expenses")
            .order("desc")
            .collect();

        // Add receipt URLs and creator info
        const expensesWithUrls = await Promise.all(
            expenses.map(async (expense) => {
                let receiptUrl = null;
                if (expense.receiptId) {
                    receiptUrl = await ctx.storage.getUrl(expense.receiptId);
                }
                // Get creator name
                const creator = await ctx.db.get(expense.userId);
                return {
                    ...expense,
                    receiptUrl,
                    creatorName: creator?.name || "Unknown"
                };
            })
        );

        return expensesWithUrls;
    },
});

export const create = mutation({
    args: {
        payee: v.string(),
        amount: v.number(),
        date: v.string(),
        category: v.string(),
        description: v.optional(v.string()),
        currency: v.string(),
        isRecurring: v.optional(v.boolean()),
        receiptId: v.optional(v.id("_storage")),
        accountId: v.optional(v.id("accounts")),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        // Get the user's name
        const user = await ctx.db.get(userId);
        const creatorName = user?.name || "A team member";

        await ctx.db.insert("expenses", {
            userId,
            ...args,
        });

        // Create notification for all team members
        const users = await ctx.db.query("users").collect();
        for (const u of users) {
            await ctx.db.insert("notifications", {
                userId: u._id,
                type: "expense_created",
                title: "Expense Added",
                message: `Added expense: ${args.payee} - $${args.amount.toFixed(2)}`,
                read: false,
                createdAt: Date.now(),
            });
        }

        // Schedule email notification
        await ctx.scheduler.runAfter(0, api.emails.sendNotification, {
            type: "expense",
            subject: `New Expense: ${args.payee}`,
            body: `${creatorName} added a new expense for ${args.payee} on ${args.date}.`,
            amount: args.amount,
            category: args.category,
            payee: args.payee,
        });
    },
});

export const generateUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");
        return await ctx.storage.generateUploadUrl();
    },
});

export const remove = mutation({
    args: { id: v.id("expenses") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const expense = await ctx.db.get(args.id);
        if (!expense) {
            throw new Error("Expense not found");
        }

        // Delete the receipt file if exists
        if (expense.receiptId) {
            await ctx.storage.delete(expense.receiptId);
        }

        await ctx.db.delete(args.id);
    },
});
