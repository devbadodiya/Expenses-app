import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all vendors (Global + User's private)
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);

        // Fetch global vendors (where userId is null)
        // convex doesn't support "is null" in filters easily with indexes without a field check or helper
        // We can just fetch all and filter in memory if list is small, or use specific indexes
        // Actually, 'by_user' index with userId: null works if we pass null explicitly if schema allows, 
        // but v.id("users") might not allow null in index query unless we type it right.
        // Let's retrieve all for now or optimize.

        // Better approach: 
        // 1. Get global vendors
        const globalVendors = await ctx.db
            .query("vendors")
            .filter(q => q.eq(q.field("userId"), undefined)) // undefined/null check
            .collect();

        let userVendors: any[] = [];
        if (userId) {
            userVendors = await ctx.db
                .query("vendors")
                .withIndex("by_user", (q) => q.eq("userId", userId))
                .collect();
        }

        // Merge and sort by name
        return [...globalVendors, ...userVendors].sort((a, b) => a.name.localeCompare(b.name));
    },
});

export const create = mutation({
    args: {
        name: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        category: v.optional(v.string()),
        logo: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        return await ctx.db.insert("vendors", {
            userId,
            ...args,
        });
    },
});

export const update = mutation({
    args: {
        id: v.id("vendors"),
        name: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        category: v.optional(v.string()),
        logo: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const vendor = await ctx.db.get(args.id);
        if (!vendor) throw new Error("Vendor not found");

        // Only allow updating own vendors
        if (vendor.userId !== userId) {
            throw new Error("Cannot edit global or other user's vendor");
        }

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
    },
});

export const remove = mutation({
    args: { id: v.id("vendors") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const vendor = await ctx.db.get(args.id);
        if (!vendor) throw new Error("Vendor not found");

        if (vendor.userId !== userId) {
            throw new Error("Cannot delete global or other user's vendor");
        }

        await ctx.db.delete(args.id);
    },
});

// Seed some initial global vendors
export const seed = internalMutation({
    args: {},
    handler: async (ctx) => {
        const getLogo = (domain: string) => `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${domain}&size=256`;

        const initialVendors = [
            // AI Providers
            { name: "OpenAI", category: "Software", logo: "" }, // Use LobeHub Icon
            { name: "Anthropic", category: "Software", logo: "" },
            { name: "OpenRouter", category: "Software", logo: "" },
            { name: "Firework AI", category: "Software", logo: "" },
            { name: "Together AI", category: "Software", logo: "" },
            { name: "Perplexity", category: "Software", logo: "" },
            { name: "Google Gemini", category: "Software", logo: "" }, // Added Gemini
            { name: "Mistral AI", category: "Software", logo: "" },

            // Cloud & Tech
            { name: "AWS", category: "Software", logo: "" },
            { name: "Google Cloud", category: "Software", logo: "" },
            { name: "Slack", category: "Software", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://slack.com&size=256" }, // Keep URL for slack if desired or empty if covered
            { name: "Zoom", category: "Software", logo: "" },
            { name: "Github", category: "Software", logo: "" },
            { name: "Vercel", category: "Software", logo: "" },
            { name: "Linear", category: "Software", logo: "" },
            { name: "Notion", category: "Software", logo: "" },
            { name: "Figma", category: "Software", logo: "" },
            { name: "Discord", category: "Software", logo: "" },

            // Travel & Transport (keep URLs or map icons if available in logic)
            { name: "Uber", category: "Travel", logo: "" },
            { name: "Lyft", category: "Travel", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://lyft.com&size=256" },
            { name: "Delta Airlines", category: "Travel", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://delta.com&size=256" },

            // Office & Supplies
            { name: "WeWork", category: "Office", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://wework.com&size=256" },
            { name: "Staples", category: "Office Supplies", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://staples.com&size=256" },
            { name: "Starbucks", category: "Meals", logo: "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://starbucks.com&size=256" },
        ];

        for (const v of initialVendors) {
            // Check if exists
            const existing = await ctx.db
                .query("vendors")
                .withIndex("by_name", (q) => q.eq("name", v.name))
                .first();

            if (!existing) {
                await ctx.db.insert("vendors", {
                    name: v.name,
                    category: v.category,
                    logo: v.logo,
                    // userId undefined for global
                });
            }
        }
    },
});
