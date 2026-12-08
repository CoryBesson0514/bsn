import "server-only";
import { createClient } from "@supabase/supabase-js";
import { normalizePopup, type PopupSettings } from "./popup";

function getDatabase() {
  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase configuration");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getPopupSettings(): Promise<PopupSettings> {
  const { data, error } = await getDatabase()
    .from("website_popup")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return normalizePopup(data);
}

export async function updatePopupSettings(
  settings: PopupSettings
) {
  const { error } = await getDatabase()
    .from("website_popup")
    .update({
      ...normalizePopup(settings),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) throw error;
}