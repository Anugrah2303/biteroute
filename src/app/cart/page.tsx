"use client";

import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import CartLine from "@/components/cart/CartLine";
import OrderSummary from "@/components/cart/OrderSummary";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearCart } from "@/store/slices/cartSlice";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.cart);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <PageShell>
      <h1 className="mb-6 text-3xl font-bold">Your cart</h1>
      {loading && items.length === 0 ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          text="Browse the menu and add something delicious."
          action={
            <Link href="/menu">
              <Button>Explore the menu</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="card px-5">
            {items.map((item) => (
              <CartLine key={item._id} item={item} />
            ))}
            <div className="py-3 text-right">
              <button onClick={() => dispatch(clearCart())} className="text-sm font-medium text-red-600 hover:underline">
                Clear cart
              </button>
            </div>
          </div>
          <div className="card h-fit space-y-4 p-5">
            <h2 className="font-semibold">Order summary</h2>
            <OrderSummary subtotal={subtotal} />
            <Link href="/checkout">
              <Button full>Proceed to checkout</Button>
            </Link>
          </div>
        </div>
      )}
    </PageShell>
  );
}
