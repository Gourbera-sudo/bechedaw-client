"use client";

import { ListingForm } from "@/components/dashboard/listing-form";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";
import { PageHeader } from "@/components/states";

export default function CreateListingPage() {
  const { user, approved } = useSellerAccess();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="Create a listing"
        description="Add clear photos and honest details. New listings are submitted to our admin team and go live once approved."
      />
      <SellerGate user={user} approved={approved}>
        <ListingForm mode="create" />
      </SellerGate>
    </div>
  );
}
