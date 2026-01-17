import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

// Get ALL recurring payments (shared team data)
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        const payments = await ctx.db.query("recurring_payments").collect();

        // Add creator info
        const paymentsWithCreator = await Promise.all(
            payments.map(async (payment) => {
                const creator = await ctx.db.get(payment.userId);
                return {
                    ...payment,
                    creatorName: creator?.name || "Unknown"
                };
            })
        );

        return paymentsWithCreator;
    },
});

export const create = mutation({
    args: {
        name: v.string(),
        amount: v.number(),
        currency: v.string(),
        interval: v.string(), // "monthly", "yearly"
        nextDueDate: v.string(),
        active: v.boolean(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        // Get the user's name
        const user = await ctx.db.get(userId);
        const creatorName = user?.name || "A team member";

        await ctx.db.insert("recurring_payments", {
            userId,
            ...args,
        });

        // Create notification for all team members
        const users = await ctx.db.query("users").collect();
        for (const u of users) {
            await ctx.db.insert("notifications", {
                userId: u._id,
                type: "recurring_created",
                title: "Recurring Payment Added",
                message: `${creatorName} added recurring payment: ${args.name} - ${args.currency}${args.amount.toFixed(2)} (${args.interval})`,
                read: false,
                createdAt: Date.now(),
            });
        }

        // Schedule email notification
        await ctx.scheduler.runAfter(0, api.emails.sendRecurringReminder, {
            paymentName: args.name,
            amount: args.amount,
            currency: args.currency,
            dueDate: args.nextDueDate,
        });
    },
});

export const toggleActive = mutation({
    args: { id: v.id("recurring_payments"), active: v.boolean() },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const payment = await ctx.db.get(args.id);
        if (!payment) {
            throw new Error("Recurring payment not found");
        }

        await ctx.db.patch(args.id, { active: args.active });
    }
});

export const remove = mutation({
    args: { id: v.id("recurring_payments") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const payment = await ctx.db.get(args.id);
        if (!payment) {
            throw new Error("Recurring payment not found");
        }

        await ctx.db.delete(args.id);
    },
});

// Cron job to check and send reminders for upcoming payments
export const checkUpcomingPayments = mutation({
    args: {},
    handler: async (ctx) => {
        const today = new Date().toISOString().split("T")[0];
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

        const payments = await ctx.db.query("recurring_payments").collect();

        for (const payment of payments) {
            if (payment.active && (payment.nextDueDate === today || payment.nextDueDate === tomorrow)) {
                // Send reminder email
                await ctx.scheduler.runAfter(0, api.emails.sendRecurringReminder, {
                    paymentName: payment.name,
                    amount: payment.amount,
                    currency: payment.currency,
                    dueDate: payment.nextDueDate,
                });
            }
        }
    },
});
