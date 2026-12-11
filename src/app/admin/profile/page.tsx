"use client";

import AdminShell from "@/components/layout/AdminShell";
import ProfileForm from "@/components/profile/ProfileForm";

export default function AdminProfilePage() {
  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>
      <ProfileForm withAddress={false} />
    </AdminShell>
  );
}
