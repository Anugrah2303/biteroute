import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { loggedIn, withApi } from "@/helper/withApi";
import { ALLOWED_IMAGE_TYPES, IMAGE_EXTENSIONS, MAX_UPLOAD_BYTES, UPLOAD_DIR } from "@/constants";

export const POST = withApi(async (req) => {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new AppError("No file received", 400);
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new AppError("Only png, jpeg, webp and gif images are allowed", 400);
  if (file.size > MAX_UPLOAD_BYTES) throw new AppError("Image must be 2 MB or smaller", 400);
  const dir = path.join(process.cwd(), UPLOAD_DIR);
  await fs.mkdir(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.${IMAGE_EXTENSIONS[file.type]}`;
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return sendSuccess({ url: `/api/files/${name}` }, "Uploaded", 201);
}, loggedIn);
