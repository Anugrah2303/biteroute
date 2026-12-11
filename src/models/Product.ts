import { Schema, Types } from "mongoose";
import { defineModel } from "@/helper/defineModel";

const productSchema = new Schema<ProductDoc>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    basePrice: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    gallery: { type: [String], default: [] },
    sizes: {
      type: [
        {
          label: { type: String, required: true },
          price: { type: Number, required: true, min: 0 }
        }
      ],
      default: []
    },
    options: [{ type: Schema.Types.ObjectId, ref: "ProductOption" }],
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true }
);

productSchema.index({ name: "text" });

export interface ProductDoc {
  name: string;
  description: string;
  category: Types.ObjectId;
  basePrice: number;
  image: string;
  gallery: string[];
  sizes: { label: string; price: number }[];
  options: Types.ObjectId[];
  isVeg: boolean;
  isAvailable: boolean;
}

export const Product = defineModel<ProductDoc>("Product", productSchema);
