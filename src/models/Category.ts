import { Schema } from "mongoose";
import { defineModel } from "@/helper/defineModel";

const categorySchema = new Schema<CategoryDoc>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    image: { type: String, default: "" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export interface CategoryDoc {
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
}

export const Category = defineModel<CategoryDoc>("Category", categorySchema);
