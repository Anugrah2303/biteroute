import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { Cart } from "@/models/Cart";
import { Order } from "@/models/Order";
import { getRazorpay, isValidSignature } from "@/lib/razorpay";
import { NotificationType, OrderStatus, PaymentStatus } from "@/enums";
import { notifyUser } from "@/utils/notify";
import { formatPrice } from "@/utils/format";
import { verifyPaymentSchema } from "@/validators";

export const POST = withApi(async (req, { user }) => {
  const body = verifyPaymentSchema.parse(await req.json());
  const order = await Order.findOne({ _id: body.orderId, user: user.id });
  if (!order) throw new AppError("Order not found", 404);
  if (order.paymentStatus === PaymentStatus.PAID) return sendSuccess(order, "Payment already verified");
  if (order.razorpayOrderId !== body.razorpay_order_id) throw new AppError("Payment does not match this order", 400);

  const { keySecret } = getRazorpay();
  const valid = isValidSignature(
    body.razorpay_order_id,
    body.razorpay_payment_id,
    body.razorpay_signature,
    keySecret
  );

  if (!valid) {
    order.paymentStatus = PaymentStatus.FAILED;
    await order.save();
    await notifyUser(user.id, {
      title: "Payment failed",
      message: "We could not verify your payment. Please try again.",
      type: NotificationType.PAYMENT,
      link: "/user/orders"
    });
    throw new AppError("Payment verification failed", 400);
  }

  order.paymentStatus = PaymentStatus.PAID;
  order.status = OrderStatus.CONFIRMED;
  order.razorpayPaymentId = body.razorpay_payment_id;
  await order.save();
  await Cart.findOneAndUpdate({ user: user.id }, { items: [] });
  await notifyUser(user.id, {
    title: "Payment received",
    message: `We received ${formatPrice(order.total)} and confirmed your order.`,
    type: NotificationType.PAYMENT,
    link: "/user/orders"
  });
  return sendSuccess(order, "Payment verified");
}, loggedIn);
