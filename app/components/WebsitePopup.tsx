"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { PopupSettings } from "../../lib/popup";
import { safeUrl } from "../../lib/popup";
import styles from "./popup.module.css";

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
    if (preview || !visible || blocked || !settings.enabled) return;

    const previousFocus = document.activeElement as HTMLElement;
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

  if (!preview && (!visible || blocked || !settings.enabled)) {
    return null;
  }

  const image = safeUrl(settings.image_url);
  const link = safeUrl(settings.button_url);

  function close() {
    if (!preview) setVisible(false);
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
        <button
          ref={closeRef}
          className={styles.close}
          aria-label="Close announcement"
          onClick={close}
          disabled={preview}
        >
          ×
        </button>

        {image && (
          <div className={styles.media}>
            <img src={image} alt="" />
          </div>
        )}

        <div className={styles.body}>
          <div className={styles.brand}>BSN.</div>

          {settings.eyebrow && (
            <span className={styles.eyebrow}>
              {settings.eyebrow}
            </span>
          )}

          <h2 className={styles.title}>
            {settings.title}
          </h2>

          <p className={styles.message}>
            {settings.message}
          </p>

          {settings.button_text && link && (
            <a
              className={styles.button}
              href={preview ? undefined : link}
              style={{
                backgroundColor: settings.accent_color,
              }}
              onClick={(event) => {
                if (preview) event.preventDefault();
                else close();
              }}
            >
              {settings.button_text}
              <span>↗</span>
            </a>
          )}

          <div className={styles.footer}>
            INDEPENDENT VISUAL PRODUCTION
          </div>
        </div>
      </div>
    </div>
  );
}