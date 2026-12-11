import nodemailer from "nodemailer";
import { APP_NAME } from "@/constants";

interface MailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendMail(input: MailInput) {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.log(`[mail:${APP_NAME}] to=${input.to} subject=${input.subject}\n${input.text}`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? `${APP_NAME} <no-reply@biteroute.local>`,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text
  });
}
