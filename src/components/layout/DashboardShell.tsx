"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import PageShell from "./PageShell";

export interface NavLink {
  href: string;
  label: string;
}

export default function DashboardShell({ links, title, children }: { links: NavLink[]; title: string; children: ReactNode }) {
  const pathname = usePathname();

  return (
    <PageShell>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-3">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-stone-400">{title}</p>
          <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {links.map((link) => {
              const active = link.href === pathname || (link.href.length > 6 && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? "bg-brand-50 text-brand-700" : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </PageShell>
  );
}
