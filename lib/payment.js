import { api } from "./api";

// Dynamic-pricing Stripe checkout: backend reads the real listing price from
// MongoDB, creates the order + Stripe session, and verifies payment after
// return. No webhooks. Never send price/seller from the frontend.
export function createListingCheckout(listingId, shippingAddress) {
  return api("/api/payments/create-checkout", {
    method: "POST",
    body: { listingId, shippingAddress },
    auth: true,
  });
}
export function verifyPayment(sessionId) {
  return api("/api/payments/verify", { method: "POST", body: { sessionId }, auth: true });
}
export function paymentStatus(orderId) {
  return api(`/api/payments/status?orderId=${encodeURIComponent(orderId)}`, { auth: true });
}
