import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { CONTENT_TYPES, UPLOAD_DIR } from "@/constants";

const FILE_PATTERN = /^[a-f0-9-]{36}\.(png|jpg|webp|gif)$/;

export async function GET(_req: NextRequest, { params }: { params: { name: string } }) {
  if (!FILE_PATTERN.test(params.name)) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }
  try {
    const file = await fs.readFile(path.join(process.cwd(), UPLOAD_DIR, params.name));
    const ext = params.name.split(".").pop() as string;
    return new NextResponse(file, {
      headers: {
        "Content-Type": CONTENT_TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });
  } catch {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }
}
