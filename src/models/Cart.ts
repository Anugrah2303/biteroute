import { Schema, Types } from "mongoose";
import { defineModel } from "@/helper/defineModel";

export interface CartItemDoc {
  _id: Types.ObjectId;
  key: string;
  product: Types.ObjectId;
  name: string;
  image: string;
  sizeLabel: string;
  options: { option: Types.ObjectId; name: string; price: number }[];
  unitPrice: number;
  quantity: number;
}

export interface CartDoc {
  user: Types.ObjectId;
  items: CartItemDoc[];
}

const cartItemSchema = new Schema({
  key: { type: String, required: true },
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true },
  image: { type: String, default: "" },
  sizeLabel: { type: String, default: "" },
  options: [
    {
      option: { type: Schema.Types.ObjectId, ref: "ProductOption" },
      name: String,
      price: Number
    }
  ],
  unitPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 }
});

const cartSchema = new Schema<CartDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema]
  },
  { timestamps: true }
);

export const Cart = defineModel<CartDoc>("Cart", cartSchema);
