"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminShell from "@/components/layout/AdminShell";
import StatusBadge from "@/components/orders/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { OrderStatus } from "@/enums";
import { ApiResponse, IOrder } from "@/interfaces";
import api from "@/lib/axios";
import { formatDate, formatPrice, statusLabel } from "@/utils/format";
import { getErrorMessage } from "@/utils/getError";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ApiResponse<IOrder[]>>("/admin/orders")
      .then(({ data }) => setOrders(data.data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  async function changeStatus(id: string, status: OrderStatus) {
    try {
      await api.patch(`/admin/orders/${id}`, { status });
      setOrders((current) => current.map((order) => (order._id === id ? { ...order, status } : order)));
      toast.success("Status updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>
      {loading ? (
        <Loader />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const customer = typeof order.user === "string" ? null : order.user;
            return (
              <div key={order._id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      #{order._id.slice(-6).toUpperCase()} <span className="font-normal text-stone-500">· {customer?.name ?? "Customer"}</span>
                    </p>
                    <p className="text-xs text-stone-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <select
                      value={order.status}
                      onChange={(e) => changeStatus(order._id, e.target.value as OrderStatus)}
                      className="field w-auto py-1.5"
                    >
                      {Object.values(OrderStatus).map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="mt-3 text-sm text-stone-600">
                  {order.items.map((item) => `${item.quantity} x ${item.name}`).join(", ")}
                </p>
                <p className="mt-2 text-sm text-stone-500">
                  {order.address.line}, {order.address.city} {order.address.pincode} · {order.phone}
                </p>
                <p className="mt-2 text-sm">
                  <span className="font-bold">{formatPrice(order.total)}</span>{" "}
                  <span className="text-stone-500">
                    · {order.paymentMethod === "cod" ? "Cash on delivery" : "Online"} · {order.paymentStatus}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
