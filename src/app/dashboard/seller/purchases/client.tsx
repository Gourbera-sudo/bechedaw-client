"use client";

import { ShoppingBag } from "lucide-react";
import { BuyerOrders } from "@/components/dashboard/buyer-orders";
import { ButtonLink } from "@/components/button-link";
import { PageHeader } from "@/components/states";

export default function SellerPurchasesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="My purchases"
        description="Items you've bought from other Bechedaw sellers, tracked just like any buyer order."
        actions={
          <ButtonLink href="/listings" className="h-10 rounded-full px-5">
            <ShoppingBag className="size-4" /> Continue shopping
          </ButtonLink>
        }
      />
      <BuyerOrders detailBasePath="/dashboard/seller/purchases" />
    </div>
  );
}
