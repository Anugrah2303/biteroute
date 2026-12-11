import { Types } from "mongoose";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { DeliveryArea } from "@/models/DeliveryArea";
import { ICartSummary } from "@/interfaces";

interface PricedProduct {
  name: string;
  image: string;
  basePrice: number;
  isAvailable: boolean;
  sizes: { label: string; price: number }[];
}

export function priceFor(product: PricedProduct, sizeLabel: string) {
  if (product.sizes.length === 0) return product.basePrice;
  const size = product.sizes.find((s) => s.label === sizeLabel);
  return size ? size.price : null;
}

export async function buildCartSummary(userId: string, pincode?: string): Promise<ICartSummary> {
  const cart = await Cart.findOne({ user: userId });
  const issues: string[] = [];

  if (!cart || cart.items.length === 0) {
    return { items: [], subtotal: 0, deliveryFee: 0, total: 0, area: null, issues };
  }

  const productIds = cart.items.map((item) => item.product as Types.ObjectId);
  const products = await Product.find({ _id: { $in: productIds } }).populate("options");
  const productMap = new Map(products.map((p) => [p.id as string, p]));

  const keep: typeof cart.items = [] as unknown as typeof cart.items;

  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product || !product.isAvailable) {
      issues.push(`${item.name} is no longer available and was removed`);
      continue;
    }
    const base = priceFor(product, item.sizeLabel);
    if (base === null) {
      issues.push(`${item.name} (${item.sizeLabel}) is no longer offered and was removed`);
      continue;
    }
    const activeOptions = (product.options as unknown as { _id: Types.ObjectId; name: string; price: number; isActive: boolean }[]).filter(
      (o) => o.isActive
    );
    const refreshed = item.options
      .map((chosen) => activeOptions.find((o) => String(o._id) === String(chosen.option)))
      .filter((o): o is NonNullable<typeof o> => Boolean(o));
    const optionTotal = refreshed.reduce((sum, o) => sum + o.price, 0);
    const unitPrice = base + optionTotal;
    if (unitPrice !== item.unitPrice) {
      issues.push(`Price of ${item.name} was updated`);
    }
    item.unitPrice = unitPrice;
    item.name = product.name;
    item.image = product.image;
    item.options = refreshed.map((o) => ({ option: o._id, name: o.name, price: o.price })) as typeof item.options;
    keep.push(item);
  }

  if (keep.length !== cart.items.length || issues.length > 0) {
    cart.items = keep;
    await cart.save();
  }

  const items = cart.items.map((item) => ({
    _id: String(item._id),
    key: item.key,
    product: String(item.product),
    name: item.name,
    image: item.image ?? "",
    sizeLabel: item.sizeLabel ?? "",
    options: item.options.map((o) => ({ name: o.name as string, price: o.price as number })),
    unitPrice: item.unitPrice,
    quantity: item.quantity
  }));

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const areaDoc = pincode ? await DeliveryArea.findOne({ pincode, isActive: true }) : null;
  const area = areaDoc
    ? {
        _id: areaDoc.id as string,
        name: areaDoc.name,
        pincode: areaDoc.pincode,
        deliveryFee: areaDoc.deliveryFee,
        minOrder: areaDoc.minOrder,
        isActive: areaDoc.isActive
      }
    : null;
  const deliveryFee = area ? area.deliveryFee : 0;

  return { items, subtotal, deliveryFee, total: subtotal + deliveryFee, area, issues };
}
