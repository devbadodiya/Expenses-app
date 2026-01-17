import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current user profile
export const get = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const user = await ctx.db.get(userId);
        if (!user) return null;

        // Get avatar URL if exists
        let avatarUrl = null;
        if (user.image && typeof user.image === "string" && user.image.startsWith("k")) {
            // It's a storage ID
            try {
                avatarUrl = await ctx.storage.getUrl(user.image as any);
            } catch {
                avatarUrl = null;
            }
        } else if (user.image) {
            avatarUrl = user.image;
        }

        return {
            id: userId,
            name: user.name || "User",
            email: user.email || "",
            image: avatarUrl,
        };
    },
});

// Update user profile
export const update = mutation({
    args: {
        name: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const updates: Record<string, string | undefined> = {};
        if (args.name !== undefined) updates.name = args.name;
        if (args.image !== undefined) updates.image = args.image;

        await ctx.db.patch(userId, updates);
    },
});

// Generate upload URL for avatar
export const generateUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Unauthorized");
        return await ctx.storage.generateUploadUrl();
    },
});
