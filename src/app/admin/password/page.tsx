"use client";

import AdminShell from "@/components/layout/AdminShell";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";

export default function AdminPasswordPage() {
  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Change password</h1>
      <ChangePasswordForm />
    </AdminShell>
  );
}
