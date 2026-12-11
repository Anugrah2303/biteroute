import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { withApi } from "@/helper/withApi";
import { Product } from "@/models/Product";
import { RELATED_PRODUCTS_LIMIT } from "@/constants";

export const GET = withApi<{ id: string }>(async (_req, { params }) => {
  const product = await Product.findById(params.id);
  if (!product) throw new AppError("Product not found", 404);
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isAvailable: true
  })
    .populate("category")
    .populate("options")
    .limit(RELATED_PRODUCTS_LIMIT);
  return sendSuccess(related);
});
