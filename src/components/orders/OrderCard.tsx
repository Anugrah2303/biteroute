import { IOrder } from "@/interfaces";
import { formatDate, formatPrice } from "@/utils/format";
import StatusBadge from "./StatusBadge";

export default function OrderCard({ order, highlight }: { order: IOrder; highlight?: boolean }) {
  return (
    <div className={`card p-5 ${highlight ? "ring-2 ring-brand-300" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Order #{order._id.slice(-6).toUpperCase()}</p>
          <p className="text-xs text-stone-500">{formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <ul className="mt-4 space-y-1 text-sm">
        {order.items.map((item, index) => (
          <li key={index} className="flex justify-between gap-3">
            <span>
              {item.quantity} x {item.name}
              {item.sizeLabel && <span className="text-stone-400"> ({item.sizeLabel})</span>}
              {item.options.length > 0 && <span className="text-stone-400"> + {item.options.map((o) => o.name).join(", ")}</span>}
            </span>
            <span>{formatPrice(item.unitPrice * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-sm">
        <span className="text-stone-500">
          {order.paymentMethod === "cod" ? "Cash on delivery" : "Online"} · {order.paymentStatus}
        </span>
        <span className="font-bold">{formatPrice(order.total)}</span>
      </div>
    </div>
  );
}
