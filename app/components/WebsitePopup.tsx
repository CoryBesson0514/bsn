"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { PopupSettings } from "../../lib/popup";
import { safeUrl } from "../../lib/popup";
import styles from "./popup.module.css";
import { trackEvent } from "./AnalyticsTracker";

type Props = {
  settings: PopupSettings;
  preview?: boolean;
};

export default function WebsitePopup({
  settings,
  preview = false,
}: Props) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const blocked =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/login" ||
    pathname === "/maintenance" ||
    pathname === "/coming-soon";

  useEffect(() => {
    if (preview) return;

    setVisible(false);

    if (!settings.enabled || blocked) return;

    const key = `bsn-popup-${settings.updated_at}`;

    try {
      if (
        settings.frequency === "once" &&
        localStorage.getItem(key)
      ) return;

      if (
        settings.frequency === "session" &&
        sessionStorage.getItem(key)
      ) return;
    } catch {}

    const timeout = window.setTimeout(() => {
      setVisible(true);
      trackEvent("popup_view", window.location.pathname);

      try {
        if (settings.frequency === "once") {
          localStorage.setItem(key, "1");
        }

        if (settings.frequency === "session") {
          sessionStorage.setItem(key, "1");
        }
      } catch {}
    }, settings.delay * 1000);

    return () => window.clearTimeout(timeout);
  }, [settings, blocked, preview]);

  useEffect(() => {
    if (
      preview ||
      !visible ||
      blocked ||
      !settings.enabled
    ) return;

    const previousFocus =
      document.activeElement as HTMLElement;

    closeRef.current?.focus();

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setVisible(false);
      }
    }

    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus();
    };
  }, [visible, preview, blocked, settings.enabled]);

  if (
    !preview &&
    (!visible || blocked || !settings.enabled)
  ) {
    return null;
  }

  const image = safeUrl(settings.image_url);
  const link = safeUrl(settings.button_url);

  function close() {
    if (!preview) {
    trackEvent("popup_close", pathname);
    setVisible(false);
    }
  }

  return (
    <div
      className={[
        styles.overlay,
        styles[settings.position],
        preview ? styles.preview : "",
      ].join(" ")}
      onClick={close}
    >
      <div
        role={preview ? undefined : "dialog"}
        aria-label={settings.title || "BSN announcement"}
        className={`${styles.popup} ${styles[settings.animation]}`}
        style={{
          backgroundColor: settings.background_color,
          color: settings.text_color,
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* CLOSE BUTTON */}

        <button
          ref={closeRef}
          className={styles.close}
          aria-label="Close announcement"
          onClick={close}
          disabled={preview}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 6L18 18M18 6L6 18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* OPTIONAL IMAGE */}

        {image && (
          <div className={styles.media}>
            <img src={image} alt="" />
          </div>
        )}

        {/* POPUP CONTENT */}

        <div className={styles.body}>

          {/* BSN LOGO */}

          <div className={styles.brand}>
            <img
              src="/animation/BSN New Logo White.png"
              alt="BSN Visual Studio"
              className={styles.brandLogo}
            />
          </div>

          {/* EDITORIAL CONTENT */}

          <div className={styles.content}>

            {settings.eyebrow && (
              <span className={styles.eyebrow}>
                {settings.eyebrow}
              </span>
            )}

            <h2 className={styles.title}>
              {settings.title}
            </h2>

            {settings.message && (
              <p className={styles.message}>
                {settings.message}
              </p>
            )}

          </div>

          {/* CALL TO ACTION */}

          {settings.button_text && link && (
            <a
              className={styles.button}
              href={preview ? undefined : link}
              style={{
                backgroundColor: settings.accent_color,
                color: settings.button_text_color,
              }}
              onClick={(event) => {
               if (preview) {
               event.preventDefault();
                 } else {
                  trackEvent("popup_click", pathname);
                  setVisible(false);
                }
}}
            >
              <span>{settings.button_text}</span>

              <svg
                className={styles.buttonArrow}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 18L18 6M6 6H18V18"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}

          {/* STUDIO SIGNATURE */}

          <div className={styles.footer}>
            INDEPENDENT VISUAL PRODUCTION
          </div>

        </div>
      </div>
    </div>
  );
}