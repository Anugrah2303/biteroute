import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { OrderStatus, PaymentStatus, Role } from "@/enums";

export const GET = withApi(async () => {
  const [users, products, orders, pending, revenue, recentOrders] = await Promise.all([
    User.countDocuments({ role: Role.USER }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING] } }),
    Order.aggregate([
      { $match: { $or: [{ paymentStatus: PaymentStatus.PAID }, { status: OrderStatus.DELIVERED }] } },
      { $group: { _id: null, total: { $sum: "$total" } } }
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email")
  ]);
  return sendSuccess({ users, products, orders, pending, revenue: revenue[0]?.total ?? 0, recentOrders });
}, adminOnly);
