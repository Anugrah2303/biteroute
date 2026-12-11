import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { Category } from "@/models/Category";
import { slugify } from "@/utils/slugify";
import { categorySchema } from "@/validators";

export const GET = withApi(async (req) => {
  const all = req.nextUrl.searchParams.get("all") === "true";
  const categories = await Category.find(all ? {} : { isActive: true }).sort({ name: 1 });
  return sendSuccess(categories);
});

export const POST = withApi(async (req) => {
  const body = categorySchema.parse(await req.json());
  const category = await Category.create({ ...body, slug: slugify(body.name) });
  return sendSuccess(category, "Category created", 201);
}, adminOnly);
