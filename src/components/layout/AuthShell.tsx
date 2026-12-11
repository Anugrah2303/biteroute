import Link from "next/link";
import { ReactNode } from "react";
import { IoRestaurant } from "react-icons/io5";
import { APP_NAME } from "@/constants";

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-stone-100 px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-2xl font-extrabold text-brand-600">
          <IoRestaurant />
          {APP_NAME}
        </Link>
        <h1 className="text-center text-xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-center text-sm text-stone-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
