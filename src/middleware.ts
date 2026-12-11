import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";
import { Role } from "@/enums";

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    const role = req.nextauth.token?.role;

    if (path.startsWith("/admin") && role !== Role.ADMIN) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/user") && role === Role.ADMIN) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: { authorized: ({ token }) => Boolean(token) }
  }
);

export const config = {
  matcher: ["/admin/:path*", "/user/:path*", "/cart", "/checkout"]
};
