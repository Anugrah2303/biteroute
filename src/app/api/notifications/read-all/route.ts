import { sendSuccess } from "@/helper/apiResponse";
import { loggedIn, withApi } from "@/helper/withApi";
import { Notification } from "@/models/Notification";

export const PATCH = withApi(async (_req, { user }) => {
  await Notification.updateMany({ user: user.id, isRead: false }, { isRead: true });
  return sendSuccess(null, "All notifications marked as read");
}, loggedIn);
