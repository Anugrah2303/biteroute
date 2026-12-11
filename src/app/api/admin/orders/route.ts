import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { Order } from "@/models/Order";

export const GET = withApi(async () => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate("user", "name email");
  return sendSuccess(orders);
}, adminOnly);
