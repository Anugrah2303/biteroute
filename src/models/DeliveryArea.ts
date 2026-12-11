import { Schema } from "mongoose";
import { defineModel } from "@/helper/defineModel";

const areaSchema = new Schema<DeliveryAreaDoc>(
  {
    name: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, unique: true, trim: true },
    deliveryFee: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export interface DeliveryAreaDoc {
  name: string;
  pincode: string;
  deliveryFee: number;
  minOrder: number;
  isActive: boolean;
}

export const DeliveryArea = defineModel<DeliveryAreaDoc>("DeliveryArea", areaSchema);
