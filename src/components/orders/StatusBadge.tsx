import { OrderStatus } from "@/enums";
import { statusLabel } from "@/utils/format";

const colors: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "bg-stone-100 text-stone-700",
  [OrderStatus.CONFIRMED]: "bg-blue-100 text-blue-700",
  [OrderStatus.PREPARING]: "bg-amber-100 text-amber-700",
  [OrderStatus.OUT_FOR_DELIVERY]: "bg-purple-100 text-purple-700",
  [OrderStatus.DELIVERED]: "bg-green-100 text-green-700",
  [OrderStatus.CANCELLED]: "bg-red-100 text-red-700"
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status]}`}>{statusLabel(status)}</span>;
}
