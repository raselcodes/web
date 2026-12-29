import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Deployed backend (app/ on Vercel). Used ONLY as a safety net when the
// deployed frontend was built without NEXT_PUBLIC_SERVER_URL (see below);
// the proper fix is setting that env var in the Vercel web project.
const PRODUCTION_SERVER_URL = "https://server2-n4uf.vercel.app";

const envUrl = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/+$/, "");

const isLocalHost = (h) =>
  h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1";

function resolveServerUrl() {
  if (typeof window === "undefined") {
    // SSR/prerender: no browser hostname available, use env or local default.
    return envUrl || "http://localhost:8000";
  }
  const pageHost = window.location.hostname;
  let url =
    envUrl || (isLocalHost(pageHost) ? "http://localhost:8000" : PRODUCTION_SERVER_URL);
  // A deployed (non-localhost) page calling a localhost backend can NEVER
  // work: the visitor's browser tries its OWN machine's :8000, so login and
  // signup fail with a network error. This happens when NEXT_PUBLIC_SERVER_URL
  // is missing on Vercel (local web/.env.local is gitignored and never reaches
  // the Vercel build, so the localhost fallback gets baked into the bundle).
  try {
    if (!isLocalHost(pageHost) && isLocalHost(new URL(url).hostname)) {
      console.warn(
        `[auth] NEXT_PUBLIC_SERVER_URL points to localhost (${url}) but the site is deployed at ${window.location.origin}. ` +
          `Falling back to ${PRODUCTION_SERVER_URL}. Set NEXT_PUBLIC_SERVER_URL=${PRODUCTION_SERVER_URL} in the Vercel web project env vars and redeploy.`
      );
      url = PRODUCTION_SERVER_URL;
    }
  } catch {
    /* malformed env URL — leave as-is, the request will surface the error */
  }
  return url;
}

export const serverUrl = resolveServerUrl();

export const authClient = createAuthClient({
  baseURL: serverUrl,
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});
