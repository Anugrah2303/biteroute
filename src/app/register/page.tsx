"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import AuthShell from "@/components/layout/AuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import api from "@/lib/axios";
import { getErrorMessage } from "@/utils/getError";
import { registerSchema } from "@/validators";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", parsed.data);
      const result = await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
      toast.success("Account created");
      router.push(result?.error ? "/login" : "/user");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Start ordering in under a minute">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Full name" value={form.name} onChange={update("name")} required autoComplete="name" />
        <Input label="Email" type="email" value={form.email} onChange={update("email")} required autoComplete="email" />
        <Input label="Password" type="password" value={form.password} onChange={update("password")} required autoComplete="new-password" />
        <Input
          label="Confirm password"
          type="password"
          value={form.confirm}
          onChange={update("confirm")}
          required
          autoComplete="new-password"
        />
        <Button type="submit" full loading={loading}>
          Sign up
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-200" />
        or
        <span className="h-px flex-1 bg-stone-200" />
      </div>
      <Button variant="outline" full onClick={() => signIn("google", { callbackUrl: "/user" })}>
        <FcGoogle size={20} />
        Sign up with Google
      </Button>
      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
