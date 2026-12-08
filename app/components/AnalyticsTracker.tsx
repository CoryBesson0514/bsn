"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function trackEvent(
  eventType:
    | "page_view"
    | "popup_view"
    | "popup_click"
    | "popup_close",
  pathname: string
) {
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/login"
  ) {
    return;
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      event_type: eventType,
      pathname,
    }),
    keepalive: true,
  }).catch(() => {});
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || previousPath.current === pathname) {
      return;
    }

    previousPath.current = pathname;

    if (process.env.NODE_ENV !== "production") {
      return;
    }

    trackEvent("page_view", pathname);
  }, [pathname]);

  return null;
}