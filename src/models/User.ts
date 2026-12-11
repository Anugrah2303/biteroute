import { Schema } from "mongoose";
import { defineModel } from "@/helper/defineModel";
import { AuthProvider, Role } from "@/enums";

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: {
      line: { type: String, default: "" },
      city: { type: String, default: "" },
      pincode: { type: String, default: "" }
    },
    role: { type: String, enum: Object.values(Role), default: Role.USER },
    provider: { type: String, enum: Object.values(AuthProvider), default: AuthProvider.CREDENTIALS },
    isBlocked: { type: Boolean, default: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false }
  },
  { timestamps: true }
);

export interface UserDoc {
  name: string;
  email: string;
  password?: string;
  image: string;
  phone: string;
  address: { line: string; city: string; pincode: string };
  role: string;
  provider: string;
  isBlocked: boolean;
  resetTokenHash?: string;
  resetTokenExpires?: Date;
}

export const User = defineModel<UserDoc>("User", userSchema);
