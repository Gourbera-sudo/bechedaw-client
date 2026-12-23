"use client";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { Panel } from "@/components/dashboard/ui";
import { PageHeader } from "@/components/states";

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Admin profile"
        description="Update your personal details and avatar. These appear on your account and in internal activity."
      />
      <Panel title="Personal details">
        <ProfileForm />
      </Panel>
    </div>
  );
}
