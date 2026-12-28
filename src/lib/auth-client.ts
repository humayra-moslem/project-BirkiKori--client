import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";

// BetterAuth runs on the Express server (app/) — cookies + signed JWTs via the jwt plugin.
function getServerUrl() {
  const configured = process.env.NEXT_PUBLIC_SERVER_BASE_URL?.trim();
  const candidates = configured?.split("||").map((value) => value.trim()).filter(Boolean) ?? [];

  for (const candidate of candidates.reverse()) {
    try {
      const url = new URL(candidate);
      if (url.protocol === "http:" || url.protocol === "https:") return url.toString().replace(/\/$/, "");
    } catch {
      // Try the next candidate, then use the local development fallback below.
    }
  }

  return "http://localhost:5000";
}

const serverUrl = getServerUrl();

export const authClient = createAuthClient({
  baseURL: serverUrl,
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
