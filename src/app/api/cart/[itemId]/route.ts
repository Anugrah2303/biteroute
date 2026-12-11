import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { Cart } from "@/models/Cart";

export const DELETE = withApi<{ itemId: string }>(async (_req, { params, user }) => {
  const cart = await Cart.findOne({ user: user.id });
  if (!cart) throw new AppError("Cart is empty", 404);
  const before = cart.items.length;
  cart.items = cart.items.filter((item) => String(item._id) !== params.itemId) as typeof cart.items;
  if (cart.items.length === before) throw new AppError("Item not found in cart", 404);
  await cart.save();
  return sendSuccess({ items: cart.items }, "Item removed");
}, loggedIn);
