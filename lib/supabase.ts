
import "server-only";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase configuration missing.");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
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

export async function getSiteSettings() {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("site_settings")
    .select("coming_soon_mode, maintenance_mode, updated_at")
    .eq("id", 1)
    .single();

  if (error || !data) {
    throw new Error("Unable to load site settings.");
  }

  return data;
}

export async function updateWebsiteMode(
  mode: "online" | "coming-soon" | "maintenance"
) {
  const supabase = getSupabase();

  const { error } = await supabase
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
    throw new Error("Unable to update website mode.");
  }
}
