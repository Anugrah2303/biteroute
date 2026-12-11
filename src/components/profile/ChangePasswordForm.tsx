"use client";

import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import api from "@/lib/axios";
import { getErrorMessage } from "@/utils/getError";

export default function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const change = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.newPassword !== form.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    setSaving(true);
    try {
      await api.put("/user/password", { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success("Password changed");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card max-w-md space-y-4 p-6">
      <Input label="Current password" type="password" value={form.currentPassword} onChange={change("currentPassword")} required />
      <Input label="New password" type="password" value={form.newPassword} onChange={change("newPassword")} required />
      <Input label="Confirm new password" type="password" value={form.confirm} onChange={change("confirm")} required />
      <Button type="submit" loading={saving}>
        Update password
      </Button>
    </form>
  );
}
