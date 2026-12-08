import "server-only";

import { getSupabase } from "./supabase";

import {
  normalizePopup,
  type PopupSettings,
} from "./popup";

// =========================================
// GET POPUP SETTINGS
// =========================================

export async function getPopupSettings(): Promise<PopupSettings> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .schema("public")
    .from("website_popup")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    console.error("[BSN Popup] Read failed:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(
      `[BSN Popup] ${error.code}: ${error.message}`
    );
  }

  if (!data) {
    throw new Error(
      "[BSN Popup] No settings found for ID 1."
    );
  }

  return normalizePopup(data);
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
      hint: error.hint,
    });

    throw new Error(
      `[BSN Popup] ${error.code}: ${error.message}`
    );
  }
}