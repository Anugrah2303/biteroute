import { NotificationType, OrderStatus, PaymentMethod, PaymentStatus, Role } from "@/enums";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface SessionUser {
  id: string;
  role: Role;
  name: string;
  email: string;
}

export interface IAddress {
  line: string;
  city: string;
  pincode: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  role: Role;
  address: IAddress;
  provider: string;
  isBlocked: boolean;
  createdAt: string;
}

export interface ISlider {
  _id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  order: number;
  isActive: boolean;
}

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
}

export interface IProductOption {
  _id: string;
  name: string;
  price: number;
  isActive: boolean;
}

export interface ISize {
  label: string;
  price: number;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  category: ICategory;
  basePrice: number;
  image: string;
  gallery: string[];
  sizes: ISize[];
  options: IProductOption[];
  isVeg: boolean;
  isAvailable: boolean;
}

export interface ICartItem {
  _id: string;
  key: string;
  product: string;
  name: string;
  image: string;
  sizeLabel: string;
  options: { name: string; price: number }[];
  unitPrice: number;
  quantity: number;
}

export interface ICart {
  items: ICartItem[];
}

export interface IDeliveryArea {
  _id: string;
  name: string;
  pincode: string;
  deliveryFee: number;
  minOrder: number;
  isActive: boolean;
}

export interface ICartSummary {
  items: ICartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  area: IDeliveryArea | null;
  issues: string[];
}

export interface IOrder {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  items: Omit<ICartItem, "_id" | "key">[];
  address: IAddress;
  phone: string;
  notes: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
}

export interface INotification {
  _id: string;
  title: string;
  message: string;
  type: NotificationType;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface IAdminStats {
  users: number;
  products: number;
  orders: number;
  revenue: number;
  pending: number;
  recentOrders: IOrder[];
}

export interface RazorpayPayload {
  orderId: string;
  amount: number;
  keyId: string;
  currency: string;
}
