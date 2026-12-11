import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { DeliveryArea } from "@/models/DeliveryArea";
import { deliveryAreaSchema } from "@/validators";

export const GET = withApi(async (req) => {
  const all = req.nextUrl.searchParams.get("all") === "true";
  const areas = await DeliveryArea.find(all ? {} : { isActive: true }).sort({ name: 1 });
  return sendSuccess(areas);
});

export const POST = withApi(async (req) => {
  const body = deliveryAreaSchema.parse(await req.json());
  const area = await DeliveryArea.create(body);
  return sendSuccess(area, "Delivery area created", 201);
}, adminOnly);
