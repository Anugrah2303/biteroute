import { sendSuccess } from "@/helper/apiResponse";
import { adminOnly, withApi } from "@/helper/withApi";
import { User } from "@/models/User";

export const GET = withApi(async () => {
  const users = await User.find().sort({ createdAt: -1 });
  return sendSuccess(users);
}, adminOnly);
