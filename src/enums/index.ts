export enum Role {
  USER = "user",
  ADMIN = "admin"
}

export enum AuthProvider {
  CREDENTIALS = "credentials",
  GOOGLE = "google"
}

export enum OrderStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  PREPARING = "preparing",
  OUT_FOR_DELIVERY = "out_for_delivery",
  DELIVERED = "delivered",
  CANCELLED = "cancelled"
}

export enum PaymentMethod {
  COD = "cod",
  RAZORPAY = "razorpay"
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed"
}

export enum NotificationType {
  ORDER = "order",
  PAYMENT = "payment",
  SYSTEM = "system"
}
