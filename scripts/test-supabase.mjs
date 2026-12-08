import { createClient } from "@supabase/supabase-js";

const url = "https://zjnwxebojwclwslarshj.supabase.co";
const key = process.env.BSN_DATABASE_SECRET?.trim();

console.log("\n=== BSN DATABASE DIAGNOSTIC V3 ===");

console.log("URL:", url);
console.log("Key configured:", Boolean(key));
console.log("Valid secret format:", key?.startsWith("sb_secret_"));

if (!key) {
  console.error("BSN_DATABASE_SECRET is missing.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

for (const table of ["site_settings", "website_popup"]) {
  const { data, error, status } = await supabase
    .schema("public")
    .from(table)
    .select("id")
    .limit(1);

  console.log("\nTable:", table);
  console.log("Status:", status);
  console.log("Data:", data);
  console.log("Error:", error);
}