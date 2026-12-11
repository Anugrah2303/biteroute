"use client";

import UserShell from "@/components/layout/UserShell";
import ProfileForm from "@/components/profile/ProfileForm";

export default function UserProfilePage() {
  return (
    <UserShell>
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>
      <ProfileForm />
    </UserShell>
  );
}
