"use client";

import { SellerApplicationForm } from "@/components/dashboard/seller-application-form";
import { PageHeader } from "@/components/states";

export default function BecomeSellerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller programme"
        title="Become a Bechedaw seller"
        description="Turn your pre-loved books, gadgets, furniture and more into someone else's next favourite find. Applications are reviewed by our admin team before your shop goes live."
      />
      <SellerApplicationForm />
    </div>
  );
}
