import bcrypt from "bcryptjs";
import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { User } from "@/models/User";
import { changePasswordSchema } from "@/validators";

export const PUT = withApi(async (req, { user }) => {
  const body = changePasswordSchema.parse(await req.json());
  const record = await User.findById(user.id).select("+password");
  if (!record) throw new AppError("User not found", 404);
  if (!record.password) throw new AppError("This account signs in with Google", 400);
  const matches = await bcrypt.compare(body.currentPassword, record.password);
  if (!matches) throw new AppError("Current password is incorrect", 400);
  record.password = await bcrypt.hash(body.newPassword, 10);
  await record.save();
  return sendSuccess(null, "Password changed");
}, loggedIn);
