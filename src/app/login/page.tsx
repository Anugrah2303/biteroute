"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import AuthShell from "@/components/layout/AuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Role } from "@/enums";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) {
      toast.error("Invalid email or password");
      setLoading(false);
      return;
    }
    const session = await getSession();
    const callback = new URLSearchParams(window.location.search).get("callbackUrl");
    const fallback = session?.user?.role === Role.ADMIN ? "/admin" : "/user";
    router.push(callback && callback.startsWith("/") ? callback : fallback);
    router.refresh();
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to order your favourite food">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
        <div className="text-right text-sm">
          <Link href="/forgot-password" className="font-medium text-brand-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" full loading={loading}>
          Log in
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-200" />
        or
        <span className="h-px flex-1 bg-stone-200" />
      </div>
      <Button variant="outline" full onClick={() => signIn("google", { callbackUrl: "/user" })}>
        <FcGoogle size={20} />
        Continue with Google
      </Button>
      <p className="mt-6 text-center text-sm text-stone-600">
        New here?{" "}
        <Link href="/register" className="font-medium text-brand-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
