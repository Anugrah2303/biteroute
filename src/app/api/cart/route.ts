import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { MAX_CART_QUANTITY } from "@/constants";
import { buildCartKey } from "@/utils/cartKey";
import { priceFor } from "@/utils/pricing";
import { addToCartSchema, updateCartSchema } from "@/validators";

export const GET = withApi(async (_req, { user }) => {
  const cart = await Cart.findOne({ user: user.id });
  return sendSuccess({ items: cart ? cart.items : [] });
}, loggedIn);

export const POST = withApi(async (req, { user }) => {
  const body = addToCartSchema.parse(await req.json());
  const product = await Product.findById(body.productId).populate("options");
  if (!product || !product.isAvailable) throw new AppError("This item is not available", 404);

  const base = priceFor(product, body.sizeLabel);
  if (base === null) throw new AppError("Select a valid size", 400);

  const allowed = product.options as unknown as { _id: { toString(): string }; name: string; price: number; isActive: boolean }[];
  const chosen = body.optionIds.map((id) => {
    const found = allowed.find((o) => o._id.toString() === id && o.isActive);
    if (!found) throw new AppError("One of the selected options is not available", 400);
    return found;
  });

  const unitPrice = base + chosen.reduce((sum, o) => sum + o.price, 0);
  const key = buildCartKey(body.productId, body.sizeLabel, body.optionIds);

  const cart = (await Cart.findOne({ user: user.id })) ?? new Cart({ user: user.id, items: [] });
  const existing = cart.items.find((item) => item.key === key);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + body.quantity, MAX_CART_QUANTITY);
    existing.unitPrice = unitPrice;
  } else {
    cart.items.push({
      key,
      product: product._id,
      name: product.name,
      image: product.image,
      sizeLabel: body.sizeLabel,
      options: chosen.map((o) => ({ option: o._id, name: o.name, price: o.price })),
      unitPrice,
      quantity: body.quantity
    } as never);
  }

  await cart.save();
  return sendSuccess({ items: cart.items }, "Added to cart", 201);
}, loggedIn);

export const PUT = withApi(async (req, { user }) => {
  const body = updateCartSchema.parse(await req.json());
  const cart = await Cart.findOne({ user: user.id });
  if (!cart) throw new AppError("Cart is empty", 404);
  const item = cart.items.find((entry) => String(entry._id) === body.itemId);
  if (!item) throw new AppError("Item not found in cart", 404);
  item.quantity = body.quantity;
  await cart.save();
  return sendSuccess({ items: cart.items });
}, loggedIn);

export const DELETE = withApi(async (_req, { user }) => {
  await Cart.findOneAndUpdate({ user: user.id }, { items: [] });
  return sendSuccess({ items: [] }, "Cart cleared");
}, loggedIn);
