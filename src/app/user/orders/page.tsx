"use client";

import { useEffect, useState } from "react";
import UserShell from "@/components/layout/UserShell";
import OrderCard from "@/components/orders/OrderCard";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import api from "@/lib/axios";
import { ApiResponse, IOrder } from "@/interfaces";

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [placed, setPlaced] = useState<string | null>(null);

  useEffect(() => {
    setPlaced(new URLSearchParams(window.location.search).get("placed"));
    api
      .get<ApiResponse<IOrder[]>>("/orders")
      .then(({ data }) => setOrders(data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <UserShell>
      <h1 className="mb-4 text-2xl font-bold">My orders</h1>
      {loading ? (
        <Loader />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" text="Orders you place will show up here." />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} highlight={order._id === placed} />
          ))}
        </div>
      )}
    </UserShell>
  );
}
