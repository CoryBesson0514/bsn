export type PopupSettings = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  message: string;
  image_url: string;
  button_text: string;
  button_url: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  position: "center" | "right" | "left";
  frequency: "always" | "session" | "once";
  animation: "fade" | "scale" | "slide";
  delay: number;
  updated_at: string;
};

export const defaultPopup: PopupSettings = {
  enabled: false,
  eyebrow: "BSN — NEWS",
  title: "Something new.",
  message: "Discover the world of BSN Visual Studio.",
  image_url: "",
  button_text: "Discover BSN",
  button_url: "/automotive",
  background_color: "#101010",
  text_color: "#ffffff",
  accent_color: "#ffffff",
  position: "center",
  frequency: "session",
  animation: "scale",
  delay: 2,
  updated_at: "",
};

export function safeUrl(value: string) {
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch {}

  return "";
}

export function normalizePopup(
  value: Partial<PopupSettings>
): PopupSettings {
  const color = (v: unknown, fallback: string) =>
    typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)
      ? v
      : fallback;

  const text = (v: unknown, max: number) =>
    typeof v === "string" ? v.slice(0, max) : "";

  const delay = Number(value.delay);

  return {
    enabled: value.enabled === true,
    eyebrow: text(value.eyebrow, 100),
    title: text(value.title, 150),
    message: text(value.message, 2000),
    image_url: safeUrl(text(value.image_url, 2000)),
    button_text: text(value.button_text, 80),
    button_url: safeUrl(text(value.button_url, 2000)),
    background_color: color(value.background_color, "#101010"),
    text_color: color(value.text_color, "#ffffff"),
    accent_color: color(value.accent_color, "#ffffff"),
    position:
      value.position === "right" || value.position === "left"
        ? value.position
        : "center",
    frequency:
      value.frequency === "always" || value.frequency === "once"
        ? value.frequency
        : "session",
    animation:
      value.animation === "fade" || value.animation === "slide"
        ? value.animation
        : "scale",
    delay: Number.isFinite(delay)
      ? Math.min(60, Math.max(0, Math.round(delay)))
      : 2,
    updated_at: text(value.updated_at, 100),
  };
}