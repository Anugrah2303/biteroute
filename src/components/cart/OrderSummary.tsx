import { formatPrice } from "@/utils/format";

interface OrderSummaryProps {
  subtotal: number;
  deliveryFee?: number;
  total?: number;
  deliveryNote?: string;
}

export default function OrderSummary({ subtotal, deliveryFee, total, deliveryNote }: OrderSummaryProps) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-stone-600">Subtotal</dt>
        <dd className="font-medium">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-stone-600">Delivery</dt>
        <dd className="font-medium">{deliveryFee === undefined ? deliveryNote ?? "Calculated at checkout" : formatPrice(deliveryFee)}</dd>
      </div>
      <div className="flex justify-between border-t border-stone-200 pt-2 text-base">
        <dt className="font-semibold">Total</dt>
        <dd className="font-bold">{formatPrice(total ?? subtotal)}</dd>
      </div>
    </dl>
  );
}
