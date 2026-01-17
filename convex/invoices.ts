import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

// Get ALL invoices (shared team data)
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        const invoices = await ctx.db
            .query("invoices")
            .order("desc")
            .collect();

        // Add creator info
        const invoicesWithCreator = await Promise.all(
            invoices.map(async (invoice) => {
                const creator = await ctx.db.get(invoice.userId);
                return {
                    ...invoice,
                    creatorName: creator?.name || "Unknown"
                };
            })
        );

        return invoicesWithCreator;
    },
});

export const getById = query({
    args: { id: v.id("invoices") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invoice = await ctx.db.get(args.id);
        if (!invoice) return null;

        // Populate creator name
        const creator = await ctx.db.get(invoice.userId);
        return {
            ...invoice,
            creatorName: creator?.name || "Unknown"
        };
    },
});

export const create = mutation({
    args: {
        number: v.string(),
        customerName: v.string(),
        date: v.string(),
        dueDate: v.string(),
        status: v.string(),
        totalAmount: v.number(),
        currency: v.string(),
        items: v.array(v.object({
            description: v.string(),
            quantity: v.number(),
            unitPrice: v.number(),
            amount: v.number(),
        })),
        fileId: v.optional(v.id("_storage")),
        paymentInfo: v.optional(v.string()),
        notes: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        // Get the user's name
        const user = await ctx.db.get(userId);
        const creatorName = user?.name || "A team member";

        await ctx.db.insert("invoices", {
            userId,
            ...args,
        });

        // Create notification for all team members
        const users = await ctx.db.query("users").collect();
        for (const u of users) {
            await ctx.db.insert("notifications", {
                userId: u._id,
                type: "invoice_created",
                title: "Invoice Created",
                message: `Invoice #${args.number} for ${args.customerName} - $${args.totalAmount.toFixed(2)}`,
                read: false,
                createdAt: Date.now(),
            });
        }

        // Schedule email notification
        await ctx.scheduler.runAfter(0, api.emails.sendNotification, {
            type: "invoice",
            subject: `New Invoice #${args.number}`,
            body: `${creatorName} created invoice #${args.number} for ${args.customerName}. Due date: ${args.dueDate}.`,
            amount: args.totalAmount,
        });
    },
});

export const update = mutation({
    args: {
        id: v.id("invoices"),
        number: v.optional(v.string()),
        customerName: v.optional(v.string()),
        date: v.optional(v.string()),
        dueDate: v.optional(v.string()),
        status: v.optional(v.string()),
        totalAmount: v.optional(v.number()),
        currency: v.optional(v.string()),
        items: v.optional(v.array(v.object({
            description: v.string(),
            quantity: v.number(),
            unitPrice: v.number(),
            amount: v.number(),
        }))),
        paymentInfo: v.optional(v.string()),
        notes: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const { id, ...fields } = args;

        await ctx.db.patch(id, fields);
    },
});

export const remove = mutation({
    args: { id: v.id("invoices") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const invoice = await ctx.db.get(args.id);
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        await ctx.db.delete(args.id);
    },
});

export const sendInvoice = mutation({
    args: {
        id: v.id("invoices"),
        toEmail: v.string()
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const invoice = await ctx.db.get(args.id);
        if (!invoice) throw new Error("Invoice not found");

        // Schedule the email action
        await ctx.scheduler.runAfter(0, api.emails.sendInvoice, {
            invoiceNumber: invoice.number,
            customerName: invoice.customerName,
            amount: invoice.totalAmount,
            dueDate: invoice.dueDate,
            invoiceUrl: `${process.env.CONVEX_SITE_URL}/dashboard/invoices/${invoice._id}`,
            toEmail: args.toEmail
        });
    },
});

export const generateUploadUrl = mutation(async (ctx) => {
    return await ctx.storage.generateUploadUrl();
});
