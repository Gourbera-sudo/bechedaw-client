"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { OrderDetail } from "@/components/dashboard/order-detail";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";

function SellerOrderDetailView() {
  const params = useParams<{ id: string }>();
  const { user, approved } = useSellerAccess();
  return (
    <SellerGate user={user} approved={approved}>
      <OrderDetail
        orderId={params?.id ?? ""}
        role="seller"
        backHref="/dashboard/seller/orders"
        backLabel="Back to sales & orders"
      />
    </SellerGate>
  );
}

export default function SellerOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl border border-border/80 bg-card" />
      }
    >
      <SellerOrderDetailView />
    </Suspense>
  );
}
