"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// =========================================
// BSN — LIVE VISITOR TRACKER
// =========================================

const HEARTBEAT_INTERVAL = 15000;

export default function LiveTracker() {
  const pathname = usePathname();

  const visitorId = useRef<string | null>(null);

  useEffect(() => {
    if (
      !pathname ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/login"
    ) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      return;
    }

    if (!visitorId.current) {
      visitorId.current = crypto.randomUUID();
    }

    let stopped = false;
    let pending = false;
    let retryAfter = 0;

    // =========================================
    // SEND HEARTBEAT
    // =========================================

    async function heartbeat() {
      if (
        stopped ||
        pending ||
        !visitorId.current ||
        document.visibilityState !== "visible" ||
        Date.now() < retryAfter
      ) {
        return;
      }

      pending = true;

      try {
        const response = await fetch(
          "/api/analytics/live",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              visitor_id: visitorId.current,
              pathname,
            }),
            keepalive: true,
            cache: "no-store",
          }
        );

        if (response.status === 429) {
          retryAfter = Date.now() + 45000;
        }

      } catch {
        // Analytics must never interrupt navigation.
      } finally {
        pending = false;
      }
    }

    // =========================================
    // INITIAL PRESENCE
    // =========================================

    void heartbeat();

    // =========================================
    // AUTOMATIC HEARTBEAT
    // =========================================

    const interval = window.setInterval(
      heartbeat,
      HEARTBEAT_INTERVAL
    );

    function handleVisibility() {
      if (
        document.visibilityState === "visible"
      ) {
        void heartbeat();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      stopped = true;

      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };

  }, [pathname]);

  return null;
}