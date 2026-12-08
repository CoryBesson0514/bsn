import "server-only";

import { getSupabase } from "./supabase";
import {
  normalizePopup,
  type PopupSettings,
} from "./popup";

// =========================================
// BSN — POPUP DATABASE
// =========================================

// =========================================
// GET POPUP SETTINGS
// =========================================

export async function getPopupSettings(): Promise<PopupSettings> {
  const supabase = getSupabase();

  console.log("[BSN Popup] Loading settings...");

  // =========================================
  // DATABASE DIAGNOSTIC V2
  // =========================================

  const diagnostic = await supabase
    .schema("public")
    .from("website_popup")
    .select("id")
    .limit(1);

  console.log("[BSN POPUP DIAGNOSTIC V2]", {
    status: diagnostic.status,
    data: diagnostic.data,
    error: diagnostic.error,
  });

  // =========================================
  // LOAD POPUP SETTINGS
  // =========================================

  const { data, error, status } = await supabase
    .schema("public")
    .from("website_popup")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("[BSN Popup] Database error:", {
      status,
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(
      `[${error.code}] ${error.message}`
    );
  }

  if (!data) {
    console.error(
      "[BSN Popup] Missing database row: ID 1"
    );

    throw new Error(
      "Popup settings row with ID 1 does not exist."
    );
  }

  try {
    const settings = normalizePopup(data);

    console.log("[BSN Popup] Successfully loaded.", {
      enabled: settings.enabled,
      title: settings.title,
      delay: settings.delay,
    });

    return settings;

  } catch (error) {
    console.error(
      "[BSN Popup] Normalization failed:",
      error
    );

    throw error;
  }
}

// =========================================
// UPDATE POPUP SETTINGS
// =========================================

export async function updatePopupSettings(
  settings: PopupSettings
): Promise<void> {
  const supabase = getSupabase();

  const normalized = normalizePopup(settings);

  const { error } = await supabase
    .schema("public")
    .from("website_popup")
    .update({
      ...normalized,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    console.error("[BSN Popup] Update failed:", {
      code: error.code,
      message: error.message,
      details: error.details,
    });

    throw new Error(
      `[${error.code}] ${error.message}`
    );
  }

  console.log(
    "[BSN Popup] Settings successfully saved."
  );
}