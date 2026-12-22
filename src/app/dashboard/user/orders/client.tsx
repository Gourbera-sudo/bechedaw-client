"use client";

import { ShoppingBag } from "lucide-react";
import { BuyerOrders } from "@/components/dashboard/buyer-orders";
import { ButtonLink } from "@/components/button-link";
import { PageHeader } from "@/components/states";

export default function UserOrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My orders"
        description="Track every purchase from payment to delivery, continue pending checkouts and leave reviews once your item arrives."
        actions={
          <ButtonLink href="/listings" className="h-10 rounded-full px-5">
            <ShoppingBag className="size-4" /> Continue shopping
          </ButtonLink>
        }
      />
      <BuyerOrders />
    </div>
  );
}
