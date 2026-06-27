import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://ptznwvnabmkhnahtyhjo.supabase.co",
  "sb_publishable_MpVhmuKWjFTCiWWPKTvWzg_qxp3ipYh"
);

for (const table of ["cctv_locations", "police_stations", "chokepoints_parking"]) {
  const { data, error } = await supabase.from(table).select("*").limit(1);
  if (error) {
    console.log(`${table}: ERROR - ${error.message}`);
  } else {
    console.log(`${table} columns:`, Object.keys(data?.[0] ?? {}));
  }
}
