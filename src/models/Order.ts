import { Schema, Types } from "mongoose";
import { defineModel } from "@/helper/defineModel";
import { OrderStatus, PaymentMethod, PaymentStatus } from "@/enums";

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    sizeLabel: { type: String, default: "" },
    options: [{ name: String, price: Number }],
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true }
  },
  { _id: false }
);

const orderSchema = new Schema<OrderDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    address: {
      line: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true }
    },
    phone: { type: String, required: true },
    notes: { type: String, default: "" },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: Object.values(PaymentMethod), required: true },
    paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    status: { type: String, enum: Object.values(OrderStatus), default: OrderStatus.PENDING },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" }
  },
  { timestamps: true }
);

export interface OrderDoc {
  user: Types.ObjectId;
  items: {
    product: Types.ObjectId;
    name: string;
    image: string;
    sizeLabel: string;
    options: { name: string; price: number }[];
    unitPrice: number;
    quantity: number;
  }[];
  address: { line: string; city: string; pincode: string };
  phone: string;
  notes: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  razorpayOrderId: string;
  razorpayPaymentId: string;
}

export const Order = defineModel<OrderDoc>("Order", orderSchema);
