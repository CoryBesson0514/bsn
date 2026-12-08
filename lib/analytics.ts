import "server-only";

import { getSupabase } from "./supabase";

// =========================================
// BSN — ANALYTICS TYPES
// =========================================

export type AnalyticsRow = {
  day: string;
  event_type: string;
  pathname: string;
  device: string;
  total: number;
};

export type AnalyticsData = {
  today: string;
  rows: AnalyticsRow[];
};

// =========================================
// GET WEBSITE ANALYTICS
// =========================================

export async function getAnalytics(): Promise<AnalyticsData> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .schema("public")
    .rpc("bsn_analytics_summary");

  if (error) {
    console.error("[BSN Analytics]", error);

    throw new Error(
      "Unable to retrieve website analytics."
    );
  }

  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const rows: AnalyticsRow[] = Array.isArray(data)
    ? data.map((row) => ({
        day: String(row.day),
        event_type: String(row.event_type),
        pathname: String(row.pathname),
        device: String(row.device),
        total: Number(row.total) || 0,
      }))
    : [];

  return {
    today,
    rows,
  };
}