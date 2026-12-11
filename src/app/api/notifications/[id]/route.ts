import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { Notification } from "@/models/Notification";

export const PATCH = withApi<{ id: string }>(async (_req, { params, user }) => {
  const item = await Notification.findOneAndUpdate({ _id: params.id, user: user.id }, { isRead: true }, { new: true });
  if (!item) throw new AppError("Notification not found", 404);
  return sendSuccess(item);
}, loggedIn);
