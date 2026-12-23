"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { OrderDetail } from "@/components/dashboard/order-detail";

function PurchaseDetailView() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetail
      orderId={params?.id ?? ""}
      role="buyer"
      backHref="/dashboard/seller/purchases"
      backLabel="Back to my purchases"
    />
  );
}

export default function SellerPurchaseDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl border border-border/80 bg-card" />
      }
    >
      <PurchaseDetailView />
    </Suspense>
  );
}
