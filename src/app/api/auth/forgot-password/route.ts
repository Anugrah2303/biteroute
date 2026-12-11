import crypto from "crypto";
import { sendSuccess } from "@/helper/apiResponse";
import { withApi } from "@/helper/withApi";
import { User } from "@/models/User";
import { sendMail } from "@/lib/mailer";
import { APP_NAME, RESET_TOKEN_TTL_MS } from "@/constants";
import { forgotPasswordSchema } from "@/validators";

export const POST = withApi(async (req) => {
  const { email } = forgotPasswordSchema.parse(await req.json());
  const user = await User.findOne({ email });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();
    const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const link = `${base}/reset-password/${token}`;
    await sendMail({
      to: user.email,
      subject: `Reset your ${APP_NAME} password`,
      text: `Open this link to choose a new password: ${link}`,
      html: `<p>Open this link to choose a new password:</p><p><a href="${link}">${link}</a></p><p>The link expires in 15 minutes.</p>`
    });
  }
  return sendSuccess(null, "If that email exists, a reset link has been sent");
});
