/**
 * middleware.ts
 *
 * Runs in Edge runtime — must only import edge-safe code (no Node.js APIs).
 * We use NextAuth built from authConfig (no bcrypt / libsql imports).
 */
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const { auth } = NextAuth(authConfig);

// Routes that are always public
const PUBLIC_ROUTES = ["/login", "/register"];

// Routes that logged-in but non-onboarded users may visit
const ONBOARDING_ROUTES = ["/setup"];

export default auth(function middleware(request: NextRequest) {
  const session = (request as any).auth;
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));
  const isOnboarding = ONBOARDING_ROUTES.some((r) => pathname.startsWith(r));
  const isDashboard = pathname.startsWith("/dashboard");

  // Not logged in — allow public routes, block everything else
  if (!session) {
    if (isPublic) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { onboardingComplete } = session.user;

  // Logged in but onboarding not done — redirect to /setup
  if (!onboardingComplete && isDashboard) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  // Logged in + onboarding done — redirect away from auth/setup pages
  if (onboardingComplete && (isPublic || isOnboarding)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico
     * - /api/auth (NextAuth internal routes)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};
