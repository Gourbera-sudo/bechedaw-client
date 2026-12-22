"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { OrderDetail } from "@/components/dashboard/order-detail";

function OrderDetailView() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetail
      orderId={params?.id ?? ""}
      role="buyer"
      backHref="/dashboard/user/orders"
      backLabel="Back to my orders"
    />
  );
}

export default function UserOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl border border-border/80 bg-card" />
      }
    >
      <OrderDetailView />
    </Suspense>
  );
}
