import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { Product } from "@/models/Product";
import { productSchema } from "@/validators";

export const GET = withApi<{ id: string }>(async (_req, { params }) => {
  const product = await Product.findById(params.id).populate("category").populate("options");
  if (!product) throw new AppError("Product not found", 404);
  return sendSuccess(product);
});

export const PUT = withApi<{ id: string }>(async (req, { params }) => {
  const body = productSchema.parse(await req.json());
  const product = await Product.findByIdAndUpdate(params.id, body, { new: true });
  if (!product) throw new AppError("Product not found", 404);
  return sendSuccess(product, "Product updated");
}, adminOnly);

export const DELETE = withApi<{ id: string }>(async (_req, { params }) => {
  const product = await Product.findByIdAndDelete(params.id);
  if (!product) throw new AppError("Product not found", 404);
  return sendSuccess({ id: params.id }, "Product deleted");
}, adminOnly);
