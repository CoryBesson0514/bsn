import "server-only";
import { createClient } from "@supabase/supabase-js";

// =========================================
// BSN — SUPABASE CONFIGURATION V3
// =========================================

const EXPECTED_PROJECT = "zjnwxebojwclwslarshj";

const EXPECTED_URL =
  `https://${EXPECTED_PROJECT}.supabase.co`;

// =========================================
// SUPABASE CONNECTION
// =========================================

export function getSupabase() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    EXPECTED_URL;

  const secret =
    process.env.BSN_DATABASE_SECRET?.trim();

  const legacyKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const key = secret || legacyKey;

  const keySource = secret
    ? "BSN_DATABASE_SECRET"
    : legacyKey
      ? "SUPABASE_SERVICE_ROLE_KEY"
      : "Missing";

  console.log("[BSN DATABASE V3]", {
    url,
    expectedProject: EXPECTED_PROJECT,
    environment: process.env.VERCEL_ENV || "local",
    deployment: process.env.VERCEL_URL || "localhost",
    hasKey: Boolean(key),
    keySource,
    keyType: !key
      ? "Missing"
      : key.startsWith("sb_secret_")
        ? "Secret key"
        : "Legacy or unknown",
  });

  if (!key) {
    throw new Error(
      "[BSN Supabase] Missing server database key."
    );
  }

  const parsedUrl = new URL(url);

  if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.hostname !== `${EXPECTED_PROJECT}.supabase.co`
  ) {
    throw new Error(
      `[BSN Supabase] Incorrect project: ${parsedUrl.hostname}`
    );
  }

  return createClient(EXPECTED_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },

    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
        }),
    },
  });
}

// =========================================
// WEBSITE SETTINGS
// =========================================

export async function getSiteSettings() {
  const supabase = getSupabase();

  const { data, error, status } = await supabase
    .schema("public")
    .from("site_settings")
    .select(
      "coming_soon_mode, maintenance_mode, updated_at"
    )
    .eq("id", 1)
    .single();

  if (error || !data) {
    console.error("[BSN SITE SETTINGS V3]", {
      status,
      code: error?.code,
      message: error?.message,
      details: error?.details,
    });

    throw new Error("Unable to load site settings.");
  }

  return data;
}

// =========================================
// WEBSITE MODE
// =========================================

export async function updateWebsiteMode(
  mode: "online" | "coming-soon" | "maintenance"
) {
  const supabase = getSupabase();

  const { error, status } = await supabase
    .schema("public")
    .from("site_settings")
    .update({
      coming_soon_mode: mode === "coming-soon",
      maintenance_mode: mode === "maintenance",
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    console.error("[BSN WEBSITE MODE V3]", {
      status,
      code: error.code,
      message: error.message,
      details: error.details,
    });

    throw new Error("Unable to update website mode.");
  }

  console.log(
    "[BSN] Website mode successfully updated:",
    mode
  );
}