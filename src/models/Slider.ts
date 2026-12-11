import { Schema } from "mongoose";
import { defineModel } from "@/helper/defineModel";

const sliderSchema = new Schema<SliderDoc>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    imageUrl: { type: String, required: true },
    link: { type: String, default: "/menu" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export interface SliderDoc {
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  order: number;
  isActive: boolean;
}

export const Slider = defineModel<SliderDoc>("Slider", sliderSchema);
