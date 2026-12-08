import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// =========================================
// BSN — SUPABASE CONFIGURATION
// =========================================

const EXPECTED_PROJECT = "zjnwxebojwclwslarshj";

// =========================================
// SUPABASE CONNECTION
// =========================================

export function getSupabase() {
  const url = "https://zjnwxebojwclwslarshj.supabase.co";

  const key =
     process.env.BSN_DATABASE_SECRET?.trim();

  console.log("[BSN DATABASE V2]", {
    url,
    expectedProject: EXPECTED_PROJECT,
    environment: process.env.VERCEL_ENV,
    deployment: process.env.VERCEL_URL,
    hasKey: Boolean(key),
    keyType: key?.startsWith("sb_secret_")
      ? "Secret key"
      : "Legacy or unknown",
  });

  // CHECK ENVIRONMENT VARIABLES

  if (!url || !key) {
    throw new Error(
      "[BSN Supabase] Configuration missing."
    );
  }

  // CHECK SUPABASE PROJECT

  const hostname = new URL(url).hostname;

  if (
    hostname !== `${EXPECTED_PROJECT}.supabase.co`
  ) {
    console.error(
      "[BSN Supabase] Incorrect project:",
      hostname
    );

    throw new Error(
      `[BSN] Incorrect Supabase project: ${hostname}`
    );
  }

  // CREATE CLIENT

  return createClient(url, key, {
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
    console.error("[BSN SITE SETTINGS V2]", {
      status,
      code: error?.code,
      message: error?.message,
      details: error?.details,
    });

    throw new Error(
      "Unable to load site settings."
    );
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
    console.error("[BSN WEBSITE MODE V2]", {
      status,
      code: error.code,
      message: error.message,
      details: error.details,
    });

    throw new Error(
      "Unable to update website mode."
    );
  }

  console.log(
    "[BSN] Website mode successfully updated:",
    mode
  );
}