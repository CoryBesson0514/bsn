"use client";

import { useState } from "react";
import type { PopupSettings } from "../../lib/popup";
import WebsitePopup from "../components/WebsitePopup";
import { savePopup } from "./popup-actions";
import styles from "./popup-manager.module.css";

export default function PopupManager({
  initial,
}: {
  initial: PopupSettings;
}) {
  const [settings, setSettings] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [mobile, setMobile] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const dirty =
    JSON.stringify(settings) !== JSON.stringify(saved);

  function update<K extends keyof PopupSettings>(
    key: K,
    value: PopupSettings[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setFeedback("");
  }

  async function publish() {
    setSaving(true);
    setFeedback("");

    try {
      const result = await savePopup(settings);

      setFeedback(result.message);

      if (result.success) {
        setSaved(settings);
      }
    } catch {
      setFeedback("Unable to publish. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.manager}>

      <div className={styles.statusBar}>
        <div>
          <span className={styles.kicker}>
            PUBLIC ANNOUNCEMENT
          </span>

          <h3>Website popup</h3>

          <p>
            Create and publish announcements without redeployment.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          aria-label="Enable website popup"
          className={`${styles.switch} ${
            settings.enabled ? styles.switchOn : ""
          }`}
          onClick={() => update("enabled", !settings.enabled)}
        >
          <span />
        </button>
      </div>

      <div className={styles.workspace}>

        <div className={styles.editor}>

          <div className={styles.group}>
            <h4>01 — CONTENT</h4>

            <label>
              Eyebrow
              <input
                value={settings.eyebrow}
                maxLength={100}
                onChange={(e) =>
                  update("eyebrow", e.target.value)
                }
              />
            </label>

            <label>
              Title
              <input
                value={settings.title}
                maxLength={150}
                onChange={(e) =>
                  update("title", e.target.value)
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows={5}
                value={settings.message}
                maxLength={2000}
                onChange={(e) =>
                  update("message", e.target.value)
                }
              />
            </label>

            <label>
              Image URL
              <input
                placeholder="/popup.jpg or https://..."
                value={settings.image_url}
                onChange={(e) =>
                  update("image_url", e.target.value)
                }
              />
            </label>

            <label>
              Button label
              <input
                value={settings.button_text}
                onChange={(e) =>
                  update("button_text", e.target.value)
                }
              />
            </label>

            <label>
              Button destination
              <input
                placeholder="/automotive"
                value={settings.button_url}
                onChange={(e) =>
                  update("button_url", e.target.value)
                }
              />
            </label>
          </div>

          <div className={styles.group}>
            <h4>02 — APPEARANCE</h4>

            <div className={styles.colors}>
              {(
                [
                  ["Background", "background_color"],
                  ["Text", "text_color"],
                  ["Button", "accent_color"],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className={styles.color}>
                  {label}

                  <input
                    type="color"
                    value={settings[key]}
                    onChange={(e) =>
                      update(key, e.target.value)
                    }
                  />

                  <small>{settings[key]}</small>
                </label>
              ))}
            </div>

            <label>
              Position

              <select
                value={settings.position}
                onChange={(e) =>
                  update(
                    "position",
                    e.target.value as PopupSettings["position"]
                  )
                }
              >
                <option value="center">Centered modal</option>
                <option value="right">Bottom right</option>
                <option value="left">Bottom left</option>
              </select>
            </label>

            <label>
              Animation

              <select
                value={settings.animation}
                onChange={(e) => {
                  update(
                    "animation",
                    e.target.value as PopupSettings["animation"]
                  );

                  setPreviewKey((key) => key + 1);
                }}
              >
                <option value="scale">Smooth scale</option>
                <option value="fade">Fade in</option>
                <option value="slide">Slide up</option>
              </select>
            </label>
          </div>

          <div className={styles.group}>
            <h4>03 — DISPLAY RULES</h4>

            <label>
              Display frequency

              <select
                value={settings.frequency}
                onChange={(e) =>
                  update(
                    "frequency",
                    e.target.value as PopupSettings["frequency"]
                  )
                }
              >
                <option value="always">Every page load</option>
                <option value="session">Once per tab session</option>
                <option value="once">Once per browser</option>
              </select>
            </label>

            <label>
              Display delay — {settings.delay}s

              <input
                type="range"
                min="0"
                max="60"
                step="1"
                value={settings.delay}
                onChange={(e) =>
                  update("delay", Number(e.target.value))
                }
              />
            </label>
          </div>

        </div>

        <div className={styles.previewColumn}>

          <div className={styles.previewToolbar}>
            <span>LIVE PREVIEW</span>

            <div className={styles.devices}>
              <button
                type="button"
                className={!mobile ? styles.selected : ""}
                onClick={() => setMobile(false)}
              >
                Desktop
              </button>

              <button
                type="button"
                className={mobile ? styles.selected : ""}
                onClick={() => setMobile(true)}
              >
                Mobile
              </button>
            </div>
          </div>

          <div className={styles.previewCanvas}>
            <div className={mobile ? styles.mobile : styles.desktop}>
              <div className={styles.browser}>
                <span />
                <span />
                <span />
                <small>BSN Visual Studio</small>
              </div>

              <WebsitePopup
                key={previewKey}
                settings={settings}
                preview
              />
            </div>
          </div>

          <button
            type="button"
            className={styles.replay}
            onClick={() => setPreviewKey((key) => key + 1)}
          >
            ↻ Replay animation
          </button>

          <p className={styles.previewNote}>
            Preview changes are not visible to visitors
            until you publish them.
          </p>

        </div>
      </div>

      <div className={styles.publishBar}>

        <div aria-live="polite">
          <span
            className={
              dirty ? styles.draftStatus : styles.savedStatus
            }
          >
            ● {dirty ? "UNSAVED CHANGES" : "SETTINGS SAVED"}
          </span>

          {feedback && (
            <p className={styles.feedback}>{feedback}</p>
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.reset}
            disabled={saving || !dirty}
            onClick={() => {
              setSettings(saved);
              setFeedback("");
            }}
          >
            Discard changes
          </button>

          <button
            type="button"
            className={styles.publish}
            disabled={saving || !dirty}
            onClick={publish}
          >
            {saving ? "Publishing..." : "Publish changes ↗"}
          </button>
        </div>

      </div>
    </div>
  );
}