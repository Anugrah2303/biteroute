"use client";

import { ReactNode } from "react";
import DashboardShell from "./DashboardShell";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/options", label: "Product options" },
  { href: "/admin/sliders", label: "Sliders" },
  { href: "/admin/delivery-areas", label: "Delivery areas" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/password", label: "Change password" }
];

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell links={links} title="Admin">
      {children}
    </DashboardShell>
  );
}
