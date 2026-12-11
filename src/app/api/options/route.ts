import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { ProductOption } from "@/models/ProductOption";
import { optionSchema } from "@/validators";

export const GET = withApi(async (req) => {
  const all = req.nextUrl.searchParams.get("all") === "true";
  const options = await ProductOption.find(all ? {} : { isActive: true }).sort({ name: 1 });
  return sendSuccess(options);
});

export const POST = withApi(async (req) => {
  const body = optionSchema.parse(await req.json());
  const option = await ProductOption.create(body);
  return sendSuccess(option, "Option created", 201);
}, adminOnly);
