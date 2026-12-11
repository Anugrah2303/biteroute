import bcrypt from "bcryptjs";
import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { withApi } from "@/helper/withApi";
import { User } from "@/models/User";
import { notifyUser } from "@/utils/notify";
import { NotificationType } from "@/enums";
import { registerSchema } from "@/validators";
import { APP_NAME } from "@/constants";

export const POST = withApi(async (req) => {
  const body = registerSchema.parse(await req.json());
  const exists = await User.findOne({ email: body.email });
  if (exists) throw new AppError("An account with this email already exists", 409);
  const hashed = await bcrypt.hash(body.password, 10);
  const user = await User.create({ name: body.name, email: body.email, password: hashed });
  await notifyUser(user.id, {
    title: `Welcome to ${APP_NAME}`,
    message: "Your account is ready. Explore the menu and place your first order.",
    type: NotificationType.SYSTEM,
    link: "/menu"
  });
  return sendSuccess({ id: user.id }, "Account created", 201);
});
