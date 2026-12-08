import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "../../../lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =========================================
// BSN — ANALYTICS CONFIGURATION
// =========================================

const EVENTS = [
  "page_view",
  "popup_view",
  "popup_click",
  "popup_close",
] as const;

const ALLOWED_PAGES = [
  "/",
  "/automotive",
  "/motion",
  "/contact",
  "/coming-soon",
  "/maintenance",
];

// =========================================
// ANALYTICS EVENT COLLECTION
// =========================================

export async function POST(request: NextRequest) {
  try {
    // =========================================
    // ORIGIN VALIDATION
    // =========================================

    const origin = request.headers.get("origin");

    if (origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // =========================================
    // EVENT VALIDATION
    // =========================================

    const body = await request.json();

    const event = body?.event_type;
    const pathname = body?.pathname;

    if (
      !EVENTS.includes(event) ||
      typeof pathname !== "string" ||
      !pathname.startsWith("/") ||
      pathname.startsWith("//") ||
      pathname.length > 300 ||
      /[?#\\\u0000-\u001f]/.test(pathname)
    ) {
      return NextResponse.json(
        { error: "Invalid event" },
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

    const ua = request.headers.get("user-agent") || "";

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

    // =========================================
    // PATH NORMALIZATION
    // =========================================

    const recordedPath = ALLOWED_PAGES.includes(pathname)
      ? pathname
      : "/other";

    // =========================================
    // SUPABASE CONNECTION
    // =========================================

    const supabase = getSupabase();

    // =========================================
    // RECORD EVENT WITH RATE LIMIT
    // =========================================

    const { data: recorded, error } = await supabase
      .schema("public")
      .rpc("bsn_record_analytics", {
        p_event_type: event,
        p_pathname: recordedPath,
        p_device: device,
      });

    // =========================================
    // DATABASE ERROR
    // =========================================

    if (error) {
      console.error("[BSN Analytics]", error);

      return NextResponse.json(
        { error: "Unable to record event" },
        { status: 500 }
      );
    }

    // =========================================
    // RATE LIMIT REACHED
    // =========================================

    if (recorded === false) {
      return new NextResponse(null, {
        status: 429,
        headers: {
          "Retry-After": "60",
        },
      });
    }

    if (recorded !== true) {
      return NextResponse.json(
        { error: "Unexpected database response" },
        { status: 500 }
      );
    }

    // =========================================
    // SUCCESS
    // =========================================

    return new NextResponse(null, {
      status: 204,
    });

  } catch (error) {
    console.error("[BSN Analytics]", error);

    return NextResponse.json(
      { error: "Unable to process request" },
      { status: 500 }
    );
  }
}