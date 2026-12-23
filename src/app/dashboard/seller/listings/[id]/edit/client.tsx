"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ListingForm } from "@/components/dashboard/listing-form";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";
import { PageHeader } from "@/components/states";

function EditListingView() {
  const params = useParams<{ id: string }>();
  const { user, approved } = useSellerAccess();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="Edit listing"
        description="Update photos, pricing or details. Edited listings are re-submitted for admin approval before going live again."
      />
      <SellerGate user={user} approved={approved}>
        <ListingForm mode="edit" listingId={params?.id ?? ""} />
      </SellerGate>
    </div>
  );
}

export default function EditListingPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl border border-border/80 bg-card" />
      }
    >
      <EditListingView />
    </Suspense>
  );
}
