import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { DeliveryArea } from "@/models/DeliveryArea";
import { deliveryAreaSchema } from "@/validators";

export const PUT = withApi<{ id: string }>(async (req, { params }) => {
  const body = deliveryAreaSchema.parse(await req.json());
  const area = await DeliveryArea.findByIdAndUpdate(params.id, body, { new: true });
  if (!area) throw new AppError("Delivery area not found", 404);
  return sendSuccess(area, "Delivery area updated");
}, adminOnly);

export const DELETE = withApi<{ id: string }>(async (_req, { params }) => {
  const area = await DeliveryArea.findByIdAndDelete(params.id);
  if (!area) throw new AppError("Delivery area not found", 404);
  return sendSuccess({ id: params.id }, "Delivery area deleted");
}, adminOnly);
