import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { withApi } from "@/helper/withApi";
import { User } from "@/models/User";
import { resetPasswordSchema } from "@/validators";

export const POST = withApi(async (req) => {
  const { token, password } = resetPasswordSchema.parse(await req.json());
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select(
    "+resetTokenHash +resetTokenExpires"
  );
  if (!user) throw new AppError("This reset link is invalid or has expired", 400);
  user.password = await bcrypt.hash(password, 10);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  return sendSuccess(null, "Password updated. You can log in now");
});
