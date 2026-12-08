// =========================================
// BSN POPUP — TYPES
// =========================================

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
  button_text_color: string;

  position: "center" | "right" | "left";
  frequency: "always" | "session" | "once";
  animation: "fade" | "scale" | "slide";
  delay: number;
  updated_at: string;
};

// =========================================
// DEFAULT SETTINGS
// =========================================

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
  button_text_color: "#080808",

  position: "center",
  frequency: "session",
  animation: "scale",

  delay: 2,
  updated_at: "",
};

// =========================================
// URL VALIDATION
// =========================================

export function safeUrl(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const url = value.trim();

  if (!url || /[\u0000-\u001f\u007f\\]/.test(url)) {
    return "";
  }

  if (
    url.startsWith("/") &&
    !url.startsWith("//")
  ) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    return "";
  }

  return "";
}

// =========================================
// SETTINGS NORMALIZATION
// =========================================

export function normalizePopup(
  value: Partial<PopupSettings> | null | undefined
): PopupSettings {
  const data = value ?? {};

  // =========================================
  // TEXT VALIDATION
  // =========================================

  function text(
    input: unknown,
    fallback: string,
    maxLength: number
  ): string {
    return typeof input === "string"
      ? input.slice(0, maxLength)
      : fallback;
  }

  // =========================================
  // COLOR VALIDATION
  // =========================================

  function color(
    input: unknown,
    fallback: string
  ): string {
    return typeof input === "string" &&
      /^#[0-9a-f]{6}$/i.test(input)
      ? input
      : fallback;
  }

  const delay = Number(
    data.delay ?? defaultPopup.delay
  );

  // =========================================
  // NORMALIZED SETTINGS
  // =========================================

  return {
    enabled: data.enabled === true,

    eyebrow: text(
      data.eyebrow,
      defaultPopup.eyebrow,
      100
    ),

    title: text(
      data.title,
      defaultPopup.title,
      150
    ),

    message: text(
      data.message,
      defaultPopup.message,
      2000
    ),

    image_url: safeUrl(data.image_url),

    button_text: text(
      data.button_text,
      defaultPopup.button_text,
      80
    ),

    button_url: safeUrl(
      data.button_url ?? defaultPopup.button_url
    ),

    // =========================================
    // APPEARANCE
    // =========================================

    background_color: color(
      data.background_color,
      defaultPopup.background_color
    ),

    text_color: color(
      data.text_color,
      defaultPopup.text_color
    ),

    accent_color: color(
      data.accent_color,
      defaultPopup.accent_color
    ),

    button_text_color: color(
      data.button_text_color,
      defaultPopup.button_text_color
    ),

    // =========================================
    // DISPLAY POSITION
    // =========================================

    position:
      data.position === "right" ||
      data.position === "left"
        ? data.position
        : "center",

    // =========================================
    // DISPLAY FREQUENCY
    // =========================================

    frequency:
      data.frequency === "always" ||
      data.frequency === "once"
        ? data.frequency
        : "session",

    // =========================================
    // ANIMATION
    // =========================================

    animation:
      data.animation === "fade" ||
      data.animation === "slide"
        ? data.animation
        : "scale",

    // =========================================
    // DISPLAY DELAY
    // =========================================

    delay: Number.isFinite(delay)
      ? Math.min(60, Math.max(0, Math.round(delay)))
      : defaultPopup.delay,

    updated_at: text(
      data.updated_at,
      "",
      100
    ),
  };
}