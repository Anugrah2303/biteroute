import { sendSuccess } from "@/helper/apiResponse";
import { loggedIn, withApi } from "@/helper/withApi";
import { buildCartSummary } from "@/utils/pricing";

export const GET = withApi(async (req, { user }) => {
  const pincode = req.nextUrl.searchParams.get("pincode") ?? undefined;
  const summary = await buildCartSummary(user.id, pincode);
  return sendSuccess(summary);
}, loggedIn);
