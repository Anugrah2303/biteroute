import { sendSuccess } from "@/helper/apiResponse";
import { loggedIn, withApi } from "@/helper/withApi";
import { Notification } from "@/models/Notification";

export const GET = withApi(async (_req, { user }) => {
  const [items, unread] = await Promise.all([
    Notification.find({ user: user.id }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ user: user.id, isRead: false })
  ]);
  return sendSuccess({ items, unread });
}, loggedIn);
