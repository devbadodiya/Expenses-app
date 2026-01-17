import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { DataModel } from "./_generated/dataModel";

const ALLOWED_DOMAIN = "cosverse.ai";

// Custom Password provider that validates email domain
const RestrictedPassword = Password<DataModel>({
    profile(params) {
        // Validate email domain
        const email = params.email as string;
        if (!email.endsWith(`@${ALLOWED_DOMAIN}`)) {
            throw new Error(`Only @${ALLOWED_DOMAIN} emails are allowed`);
        }
        return {
            email,
            name: params.name as string,
        };
    },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
    providers: [RestrictedPassword],
});
