"use client";

import { IoAdd, IoRemove, IoTrashOutline } from "react-icons/io5";
import { ICartItem } from "@/interfaces";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { removeFromCart, updateQuantity } from "@/store/slices/cartSlice";
import { formatPrice } from "@/utils/format";

export default function CartLine({ item }: { item: ICartItem }) {
  const dispatch = useAppDispatch();
  const busy = useAppSelector((state) => state.cart.busy);

  const details = [item.sizeLabel, ...item.options.map((option) => `+ ${option.name}`)].filter(Boolean).join(", ");

  return (
    <div className="flex gap-3 border-b border-stone-100 py-4">
      <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate font-medium">{item.name}</p>
          <button
            onClick={() => dispatch(removeFromCart(item._id))}
            disabled={busy}
            aria-label="Remove item"
            className="text-stone-400 hover:text-red-600"
          >
            <IoTrashOutline size={18} />
          </button>
        </div>
        {details && <p className="truncate text-xs text-stone-500">{details}</p>}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-lg border border-stone-300">
            <button
              onClick={() => item.quantity > 1 && dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity - 1 }))}
              disabled={busy || item.quantity <= 1}
              aria-label="Decrease quantity"
              className="p-1.5 hover:bg-stone-100 disabled:opacity-40"
            >
              <IoRemove size={14} />
            </button>
            <span className="w-7 text-center text-sm">{item.quantity}</span>
            <button
              onClick={() => item.quantity < 20 && dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity + 1 }))}
              disabled={busy || item.quantity >= 20}
              aria-label="Increase quantity"
              className="p-1.5 hover:bg-stone-100 disabled:opacity-40"
            >
              <IoAdd size={14} />
            </button>
          </div>
          <p className="font-semibold">{formatPrice(item.unitPrice * item.quantity)}</p>
        </div>
      </div>
    </div>
  );
}
