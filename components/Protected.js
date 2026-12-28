"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/api";

export default function Protected({ children, roles }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const path = usePathname();
  const role = normalizeRole(data?.user?.role);
  const denied = Boolean(roles && data && !roles.includes(role));

  useEffect(() => {
    if (!isPending && !data) router.replace(`/login?next=${encodeURIComponent(path || "/dashboard")}`);
    if (!isPending && denied) router.replace("/unauthorized");
  }, [isPending, data, denied, router, path]);

  if (isPending || !data || denied) {
    return <div className="max-w-6xl mx-auto p-8"><div className="skeleton h-64 w-full" /></div>;
  }
  return children;
}
