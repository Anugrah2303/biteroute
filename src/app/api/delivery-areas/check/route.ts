import { sendSuccess } from "@/helper/apiResponse";
import { withApi } from "@/helper/withApi";
import { DeliveryArea } from "@/models/DeliveryArea";

export const GET = withApi(async (req) => {
  const pincode = req.nextUrl.searchParams.get("pincode")?.trim() ?? "";
  const area = pincode ? await DeliveryArea.findOne({ pincode, isActive: true }) : null;
  return sendSuccess({ available: Boolean(area), area });
});
