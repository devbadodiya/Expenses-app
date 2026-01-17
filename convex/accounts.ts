import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get ALL accounts (shared team data)
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        return await ctx.db.query("accounts").collect();
    },
});

export const create = mutation({
    args: {
        name: v.string(),
        type: v.string(),
        balance: v.number(),
        currency: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        await ctx.db.insert("accounts", {
            userId,
            ...args,
        });
    },
});

export const updateBalance = mutation({
    args: {
        id: v.id("accounts"),
        balance: v.number(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const account = await ctx.db.get(args.id);
        if (!account) {
            throw new Error("Account not found");
        }

        await ctx.db.patch(args.id, { balance: args.balance });
    },
});

export const remove = mutation({
    args: { id: v.id("accounts") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const account = await ctx.db.get(args.id);
        if (!account) {
            throw new Error("Account not found");
        }

        await ctx.db.delete(args.id);
    },
});
