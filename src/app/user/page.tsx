"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import UserShell from "@/components/layout/UserShell";
import OrderCard from "@/components/orders/OrderCard";
import Loader from "@/components/ui/Loader";
import EmptyState from "@/components/ui/EmptyState";
import api from "@/lib/axios";
import { OrderStatus } from "@/enums";
import { ApiResponse, IOrder } from "@/interfaces";
import { formatPrice } from "@/utils/format";

export default function UserDashboardPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ApiResponse<IOrder[]>>("/orders")
      .then(({ data }) => setOrders(data.data))
      .finally(() => setLoading(false));
  }, []);

  const active = orders.filter((o) => ![OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(o.status)).length;
  const spent = orders.filter((o) => o.status !== OrderStatus.CANCELLED).reduce((sum, o) => sum + o.total, 0);

  return (
    <UserShell>
      <h1 className="text-2xl font-bold">Hi, {session?.user?.name?.split(" ")[0]}</h1>
      <p className="text-stone-500">Here is a quick look at your orders.</p>

      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total orders", value: orders.length },
              { label: "Active orders", value: active },
              { label: "Total spent", value: formatPrice(spent) }
            ].map((stat) => (
              <div key={stat.label} className="card p-5">
                <p className="text-sm text-stone-500">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          <h2 className="mb-3 mt-8 text-lg font-semibold">Recent orders</h2>
          {orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              text="Your first order is just a few taps away."
              action={
                <Link href="/menu" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  Browse the menu
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 3).map((order) => (
                <OrderCard key={order._id} order={order} />
              ))}
              {orders.length > 3 && (
                <Link href="/user/orders" className="block text-center text-sm font-medium text-brand-600 hover:underline">
                  View all orders
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </UserShell>
  );
}
