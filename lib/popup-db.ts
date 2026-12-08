import "server-only";

import { getSupabase } from "./supabase";
import {
  normalizePopup,
  type PopupSettings,
} from "./popup";

export async function getPopupSettings(): Promise<PopupSettings> {
  const supabase = getSupabase();

  console.log("[BSN Popup] Loading settings...");

  const { data, error, status } = await supabase
    .from("website_popup")
    .select("*")
    .eq("id", 1)
    .single();

  console.log("[BSN Popup] Response:", {
    status,
    data,
    error,
  });

  if (error) {
    throw new Error(
      `[BSN Popup] ${error.code}: ${error.message}`
    );
  }

  if (!data) {
    throw new Error("[BSN Popup] No data found.");
  }

  try {
    const settings = normalizePopup(data);

    console.log("[BSN Popup] Settings loaded successfully.");

    return settings;
  } catch (error) {
    console.error("[BSN Popup] Normalization failed:", error);
    throw error;
  }
}

export async function updatePopupSettings(
  settings: PopupSettings
): Promise<void> {
  const supabase = getSupabase();

  const { error } = await supabase
    .from("website_popup")
    .update({
      ...normalizePopup(settings),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) {
    console.error("[BSN Popup] Update failed:", error);
    throw error;
  }
}