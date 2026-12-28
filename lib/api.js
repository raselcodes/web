import { authClient } from "./auth-client";

export const BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

export async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const { data } = await authClient.token();
    if (data?.token) headers.Authorization = `Bearer ${data.token}`;
  }
  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Something went wrong");
  return json;
}

export const fmtDate = (d) => {
  if (!d) return "—";
  const date = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + "T00:00:00") : new Date(d);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
export const money = (n) => `৳${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
export const normalizeRole = (r) => (r === "admin" ? "admin" : r === "seller" || r === "vendor" || r === "teacher" ? "seller" : "user");
export const dashboardFor = (role) => role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user";
export const CONDITIONS = ["new", "like-new", "used", "refurbished"];
export const STATUS_STYLES = {
  pending: "badge-warning", approved: "badge-success", active: "badge-success", rejected: "badge-error",
  sold: "badge-neutral", confirmed: "badge-info", shipped: "badge-info", delivered: "badge-success",
  cancelled: "badge-error badge-outline", refunded: "badge-error", paid: "badge-success", unpaid: "badge-warning", failed: "badge-error",
};
export const badge = (s) => `badge ${STATUS_STYLES[s] || "badge-ghost"} capitalize`;
