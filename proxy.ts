
import { auth } from "./auth";
import { NextResponse } from "next/server";
import { getSiteSettings } from "./lib/supabase";

export default auth(async (request) => {
  const pathname = request.nextUrl.pathname;
  const adminEmail = process.env.ADMIN_EMAIL;

  const isAdmin = Boolean(
    adminEmail &&
    request.auth?.user?.email &&
    request.auth.user.email.toLowerCase() ===
      adminEmail.toLowerCase()
  );

  if (
    pathname === "/api/auth" ||
    pathname.startsWith("/api/auth/")
  ) {
    return NextResponse.next();
  }

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    if (!isAdmin) {
      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (isAdmin) {
      return NextResponse.redirect(
        new URL("/admin", request.url)
      );
    }

    return NextResponse.next();
  }

  // Administrator: unrestricted access.
  if (isAdmin) {
    return NextResponse.next();
  }

  // Default to maintenance if the database fails.
  let mode = "maintenance";

  try {
    const settings = await getSiteSettings();

    if (settings.maintenance_mode) {
      mode = "maintenance";
    } else if (settings.coming_soon_mode) {
      mode = "coming-soon";
    } else {
      mode = "online";
    }
  } catch {
    console.error("[BSN] Website settings unavailable.");
  }

  if (mode === "online") {
    if (
      pathname === "/coming-soon" ||
      pathname === "/maintenance"
    ) {
      return NextResponse.redirect(
        new URL("/", request.url)
      );
    }

    return NextResponse.next();
  }

  const destination =
    mode === "maintenance"
      ? "/maintenance"
      : "/coming-soon";

  if (pathname === destination) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Website temporarily unavailable." },
      { status: 503 }
    );
  }

  const response = NextResponse.redirect(
    new URL(destination, request.url)
  );

  response.headers.set("Cache-Control", "no-store");

  return response;
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|mp4|webm|woff|woff2|ttf)$).*)",
  ],
};
