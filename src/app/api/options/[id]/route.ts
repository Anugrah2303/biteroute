import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { Product } from "@/models/Product";
import { ProductOption } from "@/models/ProductOption";
import { optionSchema } from "@/validators";

export const PUT = withApi<{ id: string }>(async (req, { params }) => {
  const body = optionSchema.parse(await req.json());
  const option = await ProductOption.findByIdAndUpdate(params.id, body, { new: true });
  if (!option) throw new AppError("Option not found", 404);
  return sendSuccess(option, "Option updated");
}, adminOnly);

export const DELETE = withApi<{ id: string }>(async (_req, { params }) => {
  const option = await ProductOption.findByIdAndDelete(params.id);
  if (!option) throw new AppError("Option not found", 404);
  await Product.updateMany({ options: params.id }, { $pull: { options: params.id } });
  return sendSuccess({ id: params.id }, "Option deleted");
}, adminOnly);
