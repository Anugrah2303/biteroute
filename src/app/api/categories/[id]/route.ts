import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { slugify } from "@/utils/slugify";
import { categorySchema } from "@/validators";

export const PUT = withApi<{ id: string }>(async (req, { params }) => {
  const body = categorySchema.parse(await req.json());
  const category = await Category.findByIdAndUpdate(params.id, { ...body, slug: slugify(body.name) }, { new: true });
  if (!category) throw new AppError("Category not found", 404);
  return sendSuccess(category, "Category updated");
}, adminOnly);

export const DELETE = withApi<{ id: string }>(async (_req, { params }) => {
  const used = await Product.exists({ category: params.id });
  if (used) throw new AppError("Remove or move this category's products first", 409);
  const category = await Category.findByIdAndDelete(params.id);
  if (!category) throw new AppError("Category not found", 404);
  return sendSuccess({ id: params.id }, "Category deleted");
}, adminOnly);
