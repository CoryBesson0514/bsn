import {
  NextRequest,
  NextResponse,
} from "next/server";

import { auth } from "../../../../auth";
import { getSupabase } from "../../../../lib/supabase";
import { getLiveAnalytics } from "../../../../lib/live-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =========================================
// CONFIGURATION
// =========================================

const ALLOWED_PAGES = [
  "/",
  "/automotive",
  "/motion",
  "/contact",
  "/coming-soon",
  "/maintenance",
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_CACHE = {
  "Cache-Control": "no-store, max-age=0",
};

// =========================================
// POST — VISITOR HEARTBEAT
// =========================================

export async function POST(request) {
  try {
    const origin = request.headers.get("origin");

    if (origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    const visitorId = body?.visitor_id;
    const pathname = body?.pathname;

    // =========================================
    // VALIDATION
    // =========================================

    if (
      typeof visitorId !== "string" ||
      !UUID_PATTERN.test(visitorId) ||
      typeof pathname !== "string" ||
      !pathname.startsWith("/") ||
      pathname.startsWith("//") ||
      pathname.length > 300 ||
      /[?#\\\u0000-\u001f]/.test(pathname)
    ) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 }
      );
    }

    // =========================================
    // EXCLUDE PRIVATE PAGES
    // =========================================

    if (
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/login"
    ) {
      return new NextResponse(null, {
        status: 204,
      });
    }

    // =========================================
    // BOT FILTERING
    // =========================================

    const ua =
      request.headers.get("user-agent") || "";

    if (/bot|crawler|spider|headless/i.test(ua)) {
      return new NextResponse(null, {
        status: 204,
      });
    }

    // =========================================
    // DEVICE DETECTION
    // =========================================

    const device =
      /ipad|tablet|android(?!.*mobile)/i.test(ua)
        ? "tablet"
        : /mobile|iphone|ipod/i.test(ua)
          ? "mobile"
          : ua
            ? "desktop"
            : "unknown";

    const recordedPath =
      ALLOWED_PAGES.includes(pathname)
        ? pathname
        : "/other";

    // =========================================
    // UPDATE VISITOR PRESENCE
    // =========================================

    const supabase = getSupabase();

    const { data: recorded, error } = await supabase
      .schema("public")
      .rpc("bsn_live_heartbeat", {
        p_visitor_id: visitorId,
        p_pathname: recordedPath,
        p_device: device,
      });

    if (error) {
      console.error("[BSN Live Heartbeat]", error);

      return NextResponse.json(
        { error: "Unable to update presence" },
        { status: 500 }
      );
    }

    if (recorded === false) {
      return new NextResponse(null, {
        status: 429,
        headers: {
          "Retry-After": "45",
        },
      });
    }

    if (recorded !== true) {
      return NextResponse.json(
        { error: "Unexpected database response" },
        { status: 500 }
      );
    }

    return new NextResponse(null, {
      status: 204,
      headers: NO_CACHE,
    });

  } catch (error) {
    console.error("[BSN Live Analytics]", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// =========================================
// GET — ADMIN LIVE STATISTICS
// =========================================

export async function GET() {
  try {
    const session = await auth();
    const adminEmail = process.env.ADMIN_EMAIL;

    if (
      !adminEmail ||
      !session?.user?.email ||
      session.user.email.trim().toLowerCase() !==
        adminEmail.trim().toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Unauthorized" },
        {
          status: 401,
          headers: NO_CACHE,
        }
      );
    }

    const analytics = await getLiveAnalytics();

    return NextResponse.json(
      {
        ...analytics,
        timestamp: Date.now(),
      },
      {
        headers: NO_CACHE,
      }
    );

  } catch (error) {
    console.error("[BSN Live Dashboard]", error);

    return NextResponse.json(
      { error: "Unable to retrieve live statistics" },
      {
        status: 500,
        headers: NO_CACHE,
      }
    );
  }
}