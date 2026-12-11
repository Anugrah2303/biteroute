import { Notification } from "@/models/Notification";
import { NotificationType } from "@/enums";

interface NotifyInput {
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
}

export async function notifyUser(userId: string, input: NotifyInput) {
  await Notification.create({
    user: userId,
    title: input.title,
    message: input.message,
    type: input.type ?? NotificationType.SYSTEM,
    link: input.link ?? ""
  });
}
