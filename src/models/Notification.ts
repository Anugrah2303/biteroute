import { Schema, Types } from "mongoose";
import { defineModel } from "@/helper/defineModel";
import { NotificationType } from "@/enums";

const notificationSchema = new Schema<NotificationDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: Object.values(NotificationType), default: NotificationType.SYSTEM },
    link: { type: String, default: "" },
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export interface NotificationDoc {
  user: Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  link: string;
  isRead: boolean;
}

export const Notification = defineModel<NotificationDoc>("Notification", notificationSchema);
