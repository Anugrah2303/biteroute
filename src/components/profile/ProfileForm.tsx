"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import ImageUploader from "@/components/ui/ImageUploader";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import api from "@/lib/axios";
import { ApiResponse, IUser } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";

interface ProfileState {
  name: string;
  email: string;
  phone: string;
  image: string;
  line: string;
  city: string;
  pincode: string;
}

const empty: ProfileState = { name: "", email: "", phone: "", image: "", line: "", city: "", pincode: "" };

export default function ProfileForm({ withAddress = true }: { withAddress?: boolean }) {
  const { update } = useSession();
  const [form, setForm] = useState<ProfileState>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<ApiResponse<IUser>>("/user/profile")
      .then(({ data }) => {
        const user = data.data;
        setForm({
          name: user.name,
          email: user.email,
          phone: user.phone ?? "",
          image: user.image ?? "",
          line: user.address?.line ?? "",
          city: user.address?.city ?? "",
          pincode: user.address?.pincode ?? ""
        });
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const change = (key: keyof ProfileState) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.put("/user/profile", {
        name: form.name,
        phone: form.phone,
        image: form.image,
        address: { line: form.line, city: form.city, pincode: form.pincode }
      });
      await update({ name: form.name, image: form.image });
      toast.success("Profile updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <form onSubmit={handleSubmit} className="card max-w-2xl space-y-5 p-6">
      <ImageUploader label="Profile picture" value={form.image} onChange={(url) => setForm((c) => ({ ...c, image: url }))} round />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" value={form.name} onChange={change("name")} required />
        <Input label="Email" value={form.email} disabled readOnly />
      </div>
      <Input label="Phone" value={form.phone} onChange={change("phone")} inputMode="tel" />
      {withAddress && (
        <>
          <Input label="Address" value={form.line} onChange={change("line")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="City" value={form.city} onChange={change("city")} />
            <Input label="Pincode" value={form.pincode} onChange={change("pincode")} maxLength={6} inputMode="numeric" />
          </div>
        </>
      )}
      <Button type="submit" loading={saving}>
        Save changes
      </Button>
    </form>
  );
}
