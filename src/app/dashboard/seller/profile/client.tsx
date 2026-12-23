"use client";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { Panel } from "@/components/dashboard/ui";
import { PageHeader } from "@/components/states";

export default function SellerProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="Shop & profile settings"
        description="Update your contact details, shop name and the story buyers see about your business."
      />
      <Panel title="Shop details">
        <ProfileForm />
      </Panel>
    </div>
  );
}
