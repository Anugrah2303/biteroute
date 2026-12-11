import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { Role } from "@/enums";
import { SessionUser } from "@/interfaces";
import { AppError } from "./AppError";
import { sendError } from "./apiResponse";
import { getSessionUser } from "./session";

export interface ApiContext<P> {
  params: P;
  user: SessionUser;
}

interface ApiOptions {
  auth?: boolean;
  roles?: Role[];
}

type Handler<P> = (req: NextRequest, ctx: ApiContext<P>) => Promise<NextResponse>;

export function withApi<P = Record<string, string>>(handler: Handler<P>, options: ApiOptions = {}) {
  return async (req: NextRequest, routeCtx: { params: P }) => {
    try {
      await connectDB();
      let user = null as SessionUser | null;
      if (options.auth || options.roles) {
        user = await getSessionUser();
        if (!user) throw new AppError("Please log in to continue", 401);
        if (options.roles && !options.roles.includes(user.role)) {
          throw new AppError("You are not allowed to do this", 403);
        }
      }
      return await handler(req, { params: routeCtx?.params ?? ({} as P), user: user as SessionUser });
    } catch (error) {
      if (error instanceof ZodError) {
        return sendError(error.issues[0]?.message ?? "Invalid input", 400);
      }
      if (error instanceof AppError) {
        return sendError(error.message, error.status);
      }
      if (error instanceof mongoose.Error.CastError) {
        return sendError("Invalid id", 400);
      }
      if (typeof error === "object" && error && "code" in error && (error as { code: number }).code === 11000) {
        return sendError("That value already exists", 409);
      }
      console.error(error);
      return sendError("Something went wrong", 500);
    }
  };
}

export const adminOnly: ApiOptions = { roles: [Role.ADMIN] };
export const loggedIn: ApiOptions = { auth: true };
