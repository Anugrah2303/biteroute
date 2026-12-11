"use client";

import UserShell from "@/components/layout/UserShell";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";

export default function UserPasswordPage() {
  return (
    <UserShell>
      <h1 className="mb-4 text-2xl font-bold">Change password</h1>
      <ChangePasswordForm />
    </UserShell>
  );
}
