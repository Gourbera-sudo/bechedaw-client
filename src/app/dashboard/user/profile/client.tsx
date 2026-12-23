"use client";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { Panel } from "@/components/dashboard/ui";
import { PageHeader } from "@/components/states";

export default function UserProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile settings"
        description="Keep your contact details up to date so sellers and our support team can reach you about orders."
      />
      <Panel title="Personal details">
        <ProfileForm />
      </Panel>
    </div>
  );
}
