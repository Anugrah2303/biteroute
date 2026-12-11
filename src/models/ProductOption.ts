import { Schema } from "mongoose";
import { defineModel } from "@/helper/defineModel";

const optionSchema = new Schema<ProductOptionDoc>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export interface ProductOptionDoc {
  name: string;
  price: number;
  isActive: boolean;
}

export const ProductOption = defineModel<ProductOptionDoc>("ProductOption", optionSchema);
