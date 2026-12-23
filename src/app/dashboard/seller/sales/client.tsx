"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Older notifications and emails link to /dashboard/seller/sales.
 * Sales live at /dashboard/seller/orders now, so redirect there.
 */
export default function SellerSalesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/seller/orders");
  }, [router]);

  return (
    <div className="flex min-h-[30vh] flex-col items-center justify-center gap-3 text-center">
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Taking you to your orders…</p>
    </div>
  );
}
