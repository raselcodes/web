import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const serverUrl = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: serverUrl,
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});
