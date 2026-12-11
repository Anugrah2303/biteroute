import { FilterQuery } from "mongoose";
import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { Category } from "@/models/Category";
import { Product, ProductDoc } from "@/models/Product";
import { productSchema } from "@/validators";

export const GET = withApi(async (req) => {
  const params = req.nextUrl.searchParams;
  const filter: FilterQuery<ProductDoc> = {};
  if (params.get("all") !== "true") filter.isAvailable = true;

  const categorySlug = params.get("category");
  if (categorySlug) {
    const category = await Category.findOne({ slug: categorySlug });
    filter.category = category ? category._id : null;
  }

  const search = params.get("q")?.trim();
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  const limit = Math.min(Number(params.get("limit") ?? 100), 100);
  const products = await Product.find(filter)
    .populate("category")
    .populate("options")
    .sort({ createdAt: -1 })
    .limit(limit);
  return sendSuccess(products);
});

export const POST = withApi(async (req) => {
  const body = productSchema.parse(await req.json());
  const product = await Product.create(body);
  return sendSuccess(product, "Product created", 201);
}, adminOnly);
