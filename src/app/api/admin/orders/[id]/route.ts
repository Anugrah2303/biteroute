import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { Order } from "@/models/Order";
import { NotificationType, OrderStatus } from "@/enums";
import { notifyUser } from "@/utils/notify";
import { statusLabel } from "@/utils/format";
import { orderStatusSchema } from "@/validators";

const MESSAGES: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "Your order is waiting for confirmation.",
  [OrderStatus.CONFIRMED]: "Your order has been confirmed by the restaurant.",
  [OrderStatus.PREPARING]: "Your food is being prepared.",
  [OrderStatus.OUT_FOR_DELIVERY]: "Your order is on its way.",
  [OrderStatus.DELIVERED]: "Your order was delivered. Enjoy your meal!",
  [OrderStatus.CANCELLED]: "Your order was cancelled."
};

export const PATCH = withApi<{ id: string }>(async (req, { params }) => {
  const { status } = orderStatusSchema.parse(await req.json());
  const order = await Order.findById(params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.status === status) return sendSuccess(order, "Status unchanged");
  order.status = status;
  await order.save();
  await notifyUser(String(order.user), {
    title: `Order ${statusLabel(status).toLowerCase()}`,
    message: MESSAGES[status],
    type: NotificationType.ORDER,
    link: "/user/orders"
  });
  return sendSuccess(order, "Order status updated");
}, adminOnly);
