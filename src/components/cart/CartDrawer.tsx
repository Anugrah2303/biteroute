"use client";

import Link from "next/link";
import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import Button from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCartOpen } from "@/store/slices/uiSlice";
import CartLine from "./CartLine";
import OrderSummary from "./OrderSummary";

export default function CartDrawer() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.cartOpen);
  const items = useAppSelector((state) => state.cart.items);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => dispatch(setCartOpen(false));

  return (
    <>
      <div
        onClick={close}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Your cart</h2>
          <button onClick={close} aria-label="Close cart" className="rounded-full p-1 hover:bg-stone-100">
            <IoClose size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="py-20 text-center text-stone-500">
              <p className="font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm">Add something tasty from the menu.</p>
            </div>
          ) : (
            items.map((item) => <CartLine key={item._id} item={item} />)
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-stone-200 p-5">
            <OrderSummary subtotal={subtotal} />
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={close} className="rounded-lg border border-stone-300 py-2 text-center text-sm font-medium hover:bg-stone-100">
                View cart
              </Link>
              <Link href="/checkout" onClick={close}>
                <Button full>Checkout</Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
