import "server-only";

import { getSupabase } from "./supabase";

// =========================================
// BSN — LIVE ANALYTICS TYPES
// =========================================

export type LivePage = {
  pathname: string;
  total: number;
};

export type LiveDevice = {
  device: string;
  total: number;
};

export type LiveAnalyticsData = {
  total: number;
  pages: LivePage[];
  devices: LiveDevice[];
};

// =========================================
// GET LIVE ANALYTICS
// =========================================

export async function getLiveAnalytics():
  Promise<LiveAnalyticsData> {

  const supabase = getSupabase();

  const { data, error } = await supabase
    .schema("public")
    .rpc("bsn_live_summary");

  if (error) {
    console.error("[BSN Live Analytics]", error);

    throw new Error(
      "Unable to retrieve live analytics."
    );
  }

  return {
    total: Number(data?.total) || 0,

    pages: Array.isArray(data?.pages)
      ? data.pages.map((page: LivePage) => ({
          pathname: String(page.pathname),
          total: Number(page.total) || 0,
        }))
      : [],

    devices: Array.isArray(data?.devices)
      ? data.devices.map((device: LiveDevice) => ({
          device: String(device.device),
          total: Number(device.total) || 0,
        }))
      : [],
  };
}