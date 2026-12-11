"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { IoAdd, IoRemove } from "react-icons/io5";
import Button from "@/components/ui/Button";
import { Role } from "@/enums";
import { IProduct } from "@/interfaces";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { setCartOpen } from "@/store/slices/uiSlice";
import { formatPrice } from "@/utils/format";

interface ProductConfiguratorProps {
  product: IProduct;
  onAdded?: () => void;
}

export default function ProductConfigurator({ product, onAdded }: ProductConfiguratorProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const busy = useAppSelector((state) => state.cart.busy);
  const [sizeLabel, setSizeLabel] = useState(product.sizes[0]?.label ?? "");
  const [chosen, setChosen] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const activeOptions = product.options.filter((option) => option.isActive);

  const unitPrice = useMemo(() => {
    const base = product.sizes.length > 0 ? product.sizes.find((s) => s.label === sizeLabel)?.price ?? 0 : product.basePrice;
    const extras = activeOptions.filter((o) => chosen.includes(o._id)).reduce((sum, o) => sum + o.price, 0);
    return base + extras;
  }, [product, sizeLabel, chosen, activeOptions]);

  function toggleOption(id: string) {
    setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function handleAdd() {
    if (!session) {
      router.push("/login");
      return;
    }
    try {
      await dispatch(addToCart({ productId: product._id, sizeLabel, optionIds: chosen, quantity })).unwrap();
      toast.success(`${product.name} added to cart`);
      dispatch(setCartOpen(true));
      onAdded?.();
    } catch (message) {
      toast.error(String(message));
    }
  }

  const isAdmin = session?.user?.role === Role.ADMIN;

  return (
    <div className="space-y-5">
      {product.sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Choose size</p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                key={size.label}
                type="button"
                onClick={() => setSizeLabel(size.label)}
                className={`rounded-lg border px-3 py-2 text-sm ${
                  sizeLabel === size.label ? "border-brand-500 bg-brand-50 text-brand-700" : "border-stone-300 hover:bg-stone-50"
                }`}
              >
                {size.label} <span className="text-xs text-stone-500">{formatPrice(size.price)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeOptions.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Add extras</p>
          <div className="space-y-2">
            {activeOptions.map((option) => (
              <label key={option._id} className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2 text-sm hover:bg-stone-50">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={chosen.includes(option._id)}
                    onChange={() => toggleOption(option._id)}
                    className="h-4 w-4 accent-orange-500"
                  />
                  {option.name}
                </span>
                <span className="text-stone-500">+{formatPrice(option.price)}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center rounded-lg border border-stone-300">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2 hover:bg-stone-100"
          >
            <IoRemove />
          </button>
          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            aria-label="Increase quantity"
            className="p-2 hover:bg-stone-100"
          >
            <IoAdd />
          </button>
        </div>
        <Button onClick={handleAdd} loading={busy} disabled={isAdmin || !product.isAvailable} className="flex-1">
          {product.isAvailable ? `Add to cart  ${formatPrice(unitPrice * quantity)}` : "Currently unavailable"}
        </Button>
      </div>
    </div>
  );
}
