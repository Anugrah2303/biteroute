import { OrderStatus } from "@/enums";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

export function formatPrice(value: number) {
  return currency.format(value);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function statusLabel(status: OrderStatus) {
  return status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
