import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@/constants";
import { OrderStatus, PaymentMethod } from "@/enums";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const password = z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`);
const email = z.string().trim().toLowerCase().email("Enter a valid email");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60),
  email,
  password
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required")
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid token"),
  password
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: password
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "New password must be different",
    path: ["newPassword"]
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{0,15}$/, "Enter a valid phone number")
    .default(""),
  image: z.string().default(""),
  address: z
    .object({
      line: z.string().trim().max(200).default(""),
      city: z.string().trim().max(80).default(""),
      pincode: z.string().trim().max(10).default("")
    })
    .default({ line: "", city: "", pincode: "" })
});

export const sliderSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(240).default(""),
  imageUrl: z.string().min(1, "Image is required"),
  link: z.string().trim().default("/menu"),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true)
});

export const sliderPromptSchema = z.object({
  prompt: z.string().trim().min(3, "Describe the banner").max(300)
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  image: z.string().default(""),
  isActive: z.boolean().default(true)
});

export const optionSchema = z.object({
  name: z.string().trim().min(2).max(60),
  price: z.coerce.number().min(0),
  isActive: z.boolean().default(true)
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).default(""),
  category: objectId,
  basePrice: z.coerce.number().min(0),
  image: z.string().min(1, "Image is required"),
  gallery: z.array(z.string()).max(8).default([]),
  sizes: z
    .array(z.object({ label: z.string().trim().min(1), price: z.coerce.number().min(0) }))
    .default([]),
  options: z.array(objectId).default([]),
  isVeg: z.boolean().default(true),
  isAvailable: z.boolean().default(true)
});

export const addToCartSchema = z.object({
  productId: objectId,
  sizeLabel: z.string().default(""),
  optionIds: z.array(objectId).default([]),
  quantity: z.coerce.number().int().min(1).max(20).default(1)
});

export const updateCartSchema = z.object({
  itemId: objectId,
  quantity: z.coerce.number().int().min(1).max(20)
});

export const deliveryAreaSchema = z.object({
  name: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  deliveryFee: z.coerce.number().min(0),
  minOrder: z.coerce.number().min(0).default(0),
  isActive: z.boolean().default(true)
});

export const checkoutSchema = z.object({
  address: z.object({
    line: z.string().trim().min(5, "Enter your full address"),
    city: z.string().trim().min(2, "Enter your city"),
    pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits")
  }),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,15}$/, "Enter a valid phone number"),
  notes: z.string().trim().max(300).default(""),
  paymentMethod: z.nativeEnum(PaymentMethod)
});

export const verifyPaymentSchema = z.object({
  orderId: objectId,
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1)
});

export const orderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus)
});
