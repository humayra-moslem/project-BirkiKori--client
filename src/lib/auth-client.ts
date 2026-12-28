import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";

// BetterAuth runs on the Express server (app/) — cookies + signed JWTs via the jwt plugin.
const serverUrl = process.env.NEXT_PUBLIC_SERVER_BASE_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: serverUrl.replace(/\/$/, ""),
  fetchOptions: { credentials: "include" },
  plugins: [
    jwtClient(),
    inferAdditionalFields<{
      role: string;
      sellerStatus: string;
      phone: string;
      address: string;
      businessName: string;
      businessDescription: string;
      premium: boolean;
      isBanned: boolean;
    }>(),
  ],
});

export const { signIn, signUp, signOut, updateUser, useSession } = authClient;
