import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { Slider } from "@/models/Slider";
import { sliderSchema } from "@/validators";

export const PUT = withApi<{ id: string }>(async (req, { params }) => {
  const body = sliderSchema.parse(await req.json());
  const slider = await Slider.findByIdAndUpdate(params.id, body, { new: true });
  if (!slider) throw new AppError("Slider not found", 404);
  return sendSuccess(slider, "Slider updated");
}, adminOnly);

export const DELETE = withApi<{ id: string }>(async (_req, { params }) => {
  const slider = await Slider.findByIdAndDelete(params.id);
  if (!slider) throw new AppError("Slider not found", 404);
  return sendSuccess({ id: params.id }, "Slider deleted");
}, adminOnly);
