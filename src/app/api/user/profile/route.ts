import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { User } from "@/models/User";
import { profileSchema } from "@/validators";

export const GET = withApi(async (_req, { user }) => {
  const record = await User.findById(user.id);
  if (!record) throw new AppError("User not found", 404);
  return sendSuccess(record);
}, loggedIn);

export const PUT = withApi(async (req, { user }) => {
  const body = profileSchema.parse(await req.json());
  const record = await User.findByIdAndUpdate(user.id, body, { new: true });
  if (!record) throw new AppError("User not found", 404);
  return sendSuccess(record, "Profile updated");
}, loggedIn);
