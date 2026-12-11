import { NextResponse } from "next/server";

export function sendSuccess<T>(data: T, message = "Success", status = 200) {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function sendError(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}
