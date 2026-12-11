import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { Cart } from "@/models/Cart";
import { Order } from "@/models/Order";
import { getRazorpay } from "@/lib/razorpay";
import { NotificationType, OrderStatus, PaymentMethod, PaymentStatus } from "@/enums";
import { buildCartSummary } from "@/utils/pricing";
import { notifyUser } from "@/utils/notify";
import { formatPrice } from "@/utils/format";
import { checkoutSchema } from "@/validators";

export const GET = withApi(async (_req, { user }) => {
  const orders = await Order.find({ user: user.id }).sort({ createdAt: -1 });
  return sendSuccess(orders);
}, loggedIn);

export const POST = withApi(async (req, { user }) => {
  const body = checkoutSchema.parse(await req.json());
  const summary = await buildCartSummary(user.id, body.address.pincode);

  if (summary.items.length === 0) throw new AppError("Your cart is empty", 400);
  if (!summary.area) throw new AppError("We do not deliver to this pincode yet", 400);
  if (summary.subtotal < summary.area.minOrder) {
    throw new AppError(`Minimum order for this area is ${formatPrice(summary.area.minOrder)}`, 400);
  }
  if (summary.issues.length > 0) {
    throw new AppError("Your cart changed. Please review it and try again", 409);
  }

  const order = await Order.create({
    user: user.id,
    items: summary.items.map((item) => ({
      product: item.product,
      name: item.name,
      image: item.image,
      sizeLabel: item.sizeLabel,
      options: item.options,
      unitPrice: item.unitPrice,
      quantity: item.quantity
    })),
    address: body.address,
    phone: body.phone,
    notes: body.notes,
    subtotal: summary.subtotal,
    deliveryFee: summary.deliveryFee,
    total: summary.total,
    paymentMethod: body.paymentMethod,
    paymentStatus: PaymentStatus.PENDING,
    status: OrderStatus.PENDING
  });

  if (body.paymentMethod === PaymentMethod.COD) {
    await Cart.findOneAndUpdate({ user: user.id }, { items: [] });
    await notifyUser(user.id, {
      title: "Order placed",
      message: `Your order of ${formatPrice(order.total)} was placed. Pay on delivery.`,
      type: NotificationType.ORDER,
      link: "/user/orders"
    });
    return sendSuccess({ order, razorpay: null }, "Order placed", 201);
  }

  const { client, keyId } = getRazorpay();
  const remote = await client.orders.create({
    amount: Math.round(order.total * 100),
    currency: "INR",
    receipt: order.id
  });
  order.razorpayOrderId = remote.id;
  await order.save();

  return sendSuccess(
    {
      order,
      razorpay: { orderId: remote.id, amount: remote.amount, currency: remote.currency, keyId }
    },
    "Payment initiated",
    201
  );
}, loggedIn);
