import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { Slider } from "@/models/Slider";
import { sliderSchema } from "@/validators";

export const GET = withApi(async (req) => {
  const all = req.nextUrl.searchParams.get("all") === "true";
  const filter = all ? {} : { isActive: true };
  const sliders = await Slider.find(filter).sort({ order: 1, createdAt: -1 });
  return sendSuccess(sliders);
});

export const POST = withApi(async (req) => {
  const body = sliderSchema.parse(await req.json());
  const slider = await Slider.create(body);
  return sendSuccess(slider, "Slider created", 201);
}, adminOnly);
