"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageShell from "@/components/layout/PageShell";
import OrderSummary from "@/components/cart/OrderSummary";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import { useDebounce } from "@/hooks/useDebounce";
import { ApiResponse, ICartSummary, IOrder, IUser, RazorpayPayload } from "@/interfaces";
import { PaymentMethod } from "@/enums";
import api from "@/lib/axios";
import { useAppDispatch } from "@/store/hooks";
import { fetchCart } from "@/store/slices/cartSlice";
import { fetchNotifications } from "@/store/slices/notificationSlice";
import { formatPrice } from "@/utils/format";
import { getErrorMessage } from "@/utils/getError";
import { loadRazorpay } from "@/utils/loadRazorpay";

const emptySummary: ICartSummary = { items: [], subtotal: 0, deliveryFee: 0, total: 0, area: null, issues: [] };

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [summary, setSummary] = useState<ICartSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ line: "", city: "", pincode: "", phone: "", notes: "" });
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.COD);
  const pincode = useDebounce(form.pincode, 500);

  const sync = useCallback(
    async (code: string) => {
      try {
        const { data } = await api.get<ApiResponse<ICartSummary>>("/cart/summary", {
          params: /^\d{6}$/.test(code) ? { pincode: code } : undefined
        });
        setSummary(data.data);
        data.data.issues.forEach((issue) => toast(issue, { icon: "ℹ️" }));
        if (data.data.issues.length > 0) dispatch(fetchCart());
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    sync(pincode);
  }, [pincode, sync]);

  useEffect(() => {
    api
      .get<ApiResponse<IUser>>("/user/profile")
      .then(({ data }) => {
        const user = data.data;
        setForm((current) => ({
          ...current,
          line: user.address?.line ?? "",
          city: user.address?.city ?? "",
          pincode: user.address?.pincode ?? "",
          phone: user.phone ?? ""
        }));
      })
      .catch(() => undefined);
  }, []);

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const pincodeReady = /^\d{6}$/.test(form.pincode);
  const deliverable = pincodeReady && Boolean(summary.area);
  const belowMinimum = summary.area ? summary.subtotal < summary.area.minOrder : false;

  async function finish(order: IOrder) {
    await dispatch(fetchCart());
    dispatch(fetchNotifications());
    toast.success("Order placed");
    router.push(`/user/orders?placed=${order._id}`);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!deliverable) {
      toast.error("We do not deliver to this pincode yet");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post<ApiResponse<{ order: IOrder; razorpay: RazorpayPayload | null }>>("/orders", {
        address: { line: form.line, city: form.city, pincode: form.pincode },
        phone: form.phone,
        notes: form.notes,
        paymentMethod: method
      });
      const { order, razorpay } = data.data;

      if (!razorpay) {
        await finish(order);
        return;
      }

      const Razorpay = await loadRazorpay();
      const checkout = new Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        order_id: razorpay.orderId,
        name: "BiteRoute",
        description: "Food order",
        prefill: { contact: form.phone },
        theme: { color: "#f97316" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await api.post("/orders/verify", { orderId: order._id, ...response });
            await finish(order);
          } catch (error) {
            toast.error(getErrorMessage(error));
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast.error("Payment was cancelled");
            setSubmitting(false);
          }
        }
      });
      checkout.open();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <PageShell>
        <Loader />
      </PageShell>
    );
  }

  if (summary.items.length === 0) {
    return (
      <PageShell>
        <EmptyState
          title="Nothing to check out"
          text="Add some dishes to your cart first."
          action={
            <Link href="/menu">
              <Button>Browse the menu</Button>
            </Link>
          }
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="font-semibold">Delivery address</h2>
            <Input label="Address" value={form.line} onChange={update("line")} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="City" value={form.city} onChange={update("city")} required />
              <Input label="Pincode" value={form.pincode} onChange={update("pincode")} maxLength={6} inputMode="numeric" required />
            </div>
            {pincodeReady && (
              <p className={`text-sm ${deliverable ? "text-green-700" : "text-red-600"}`}>
                {deliverable
                  ? `Delivering to ${summary.area?.name}. Fee ${formatPrice(summary.area?.deliveryFee ?? 0)}`
                  : "Sorry, we do not deliver to this pincode yet."}
              </p>
            )}
            <Input label="Phone number" value={form.phone} onChange={update("phone")} inputMode="tel" required />
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-stone-700">Delivery notes (optional)</span>
              <textarea value={form.notes} onChange={update("notes")} rows={2} maxLength={300} className="field" />
            </label>
          </section>

          <section className="card space-y-3 p-5">
            <h2 className="font-semibold">Payment method</h2>
            {[
              { value: PaymentMethod.COD, label: "Cash on delivery", hint: "Pay when your food arrives" },
              { value: PaymentMethod.RAZORPAY, label: "Pay online", hint: "UPI, cards and netbanking via Razorpay" }
            ].map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${
                  method === option.value ? "border-brand-500 bg-brand-50" : "border-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={method === option.value}
                  onChange={() => setMethod(option.value)}
                  className="mt-1 accent-orange-500"
                />
                <span>
                  <span className="block font-medium">{option.label}</span>
                  <span className="text-stone-500">{option.hint}</span>
                </span>
              </label>
            ))}
          </section>
        </div>

        <aside className="card h-fit space-y-4 p-5">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="space-y-2 text-sm">
            {summary.items.map((item) => (
              <li key={item._id} className="flex justify-between gap-3">
                <span className="text-stone-700">
                  {item.quantity} x {item.name}
                  {item.sizeLabel && <span className="text-stone-400"> ({item.sizeLabel})</span>}
                </span>
                <span>{formatPrice(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="h-px bg-stone-200" />
          <OrderSummary
            subtotal={summary.subtotal}
            deliveryFee={deliverable ? summary.deliveryFee : undefined}
            total={deliverable ? summary.total : summary.subtotal}
            deliveryNote="Enter your pincode"
          />
          {belowMinimum && summary.area && (
            <p className="text-sm text-red-600">Minimum order for this area is {formatPrice(summary.area.minOrder)}.</p>
          )}
          <Button type="submit" full loading={submitting} disabled={!deliverable || belowMinimum}>
            {method === PaymentMethod.COD ? "Place order" : "Pay and place order"}
          </Button>
        </aside>
      </form>
    </PageShell>
  );
}
