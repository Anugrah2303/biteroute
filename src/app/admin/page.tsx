"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/layout/AdminShell";
import StatusBadge from "@/components/orders/StatusBadge";
import Loader from "@/components/ui/Loader";
import { ApiResponse, IAdminStats } from "@/interfaces";
import api from "@/lib/axios";
import { formatDate, formatPrice } from "@/utils/format";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<IAdminStats | null>(null);

  useEffect(() => {
    api.get<ApiResponse<IAdminStats>>("/admin/stats").then(({ data }) => setStats(data.data));
  }, []);

  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      {!stats ? (
        <Loader />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Customers", value: stats.users },
              { label: "Products", value: stats.products },
              { label: "Orders", value: stats.orders },
              { label: "Open orders", value: stats.pending },
              { label: "Revenue", value: formatPrice(stats.revenue) }
            ].map((item) => (
              <div key={item.label} className="card p-5">
                <p className="text-sm text-stone-500">{item.label}</p>
                <p className="mt-1 text-2xl font-bold">{item.value}</p>
              </div>
            ))}
          </div>

          <h2 className="mb-3 mt-8 text-lg font-semibold">Recent orders</h2>
          <div className="card divide-y divide-stone-100">
            {stats.recentOrders.length === 0 && <p className="p-5 text-sm text-stone-500">No orders yet.</p>}
            {stats.recentOrders.map((order) => (
              <div key={order._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-medium">
                    #{order._id.slice(-6).toUpperCase()} · {typeof order.user === "string" ? "Customer" : order.user.name}
                  </p>
                  <p className="text-xs text-stone-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatPrice(order.total)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </AdminShell>
  );
}
