import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // 1. Get the token from cookies
  const token = request.cookies.get("token")?.value; // Replace 'token' with your actual cookie name
  const { pathname } = request.nextUrl;

  // 2. Define protected and public routes
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  const isProtectedPage = pathname.startsWith("/upload");

  // Logic: If logged in and trying to access signin/up -> Redirect to Home
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Logic: If NOT logged in and trying to access upload -> Redirect to Signin
  if (!token && isProtectedPage) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  return NextResponse.next();
}

// Only run middleware on these paths
export const config = {
  matcher: ["/signin", "/signup", "/upload/:path*"],
};
