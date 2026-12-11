"use client";

import { ReactNode } from "react";
import DashboardShell from "./DashboardShell";

const links = [
  { href: "/user", label: "Overview" },
  { href: "/user/orders", label: "My orders" },
  { href: "/user/profile", label: "Profile" },
  { href: "/user/password", label: "Change password" }
];

export default function UserShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell links={links} title="My account">
      {children}
    </DashboardShell>
  );
}
