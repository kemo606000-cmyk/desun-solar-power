import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

if (!url || !key) {
  throw new Error("Missing Supabase credentials");
}

const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function testConnection() {
  const { data, error } = await supabase
    .from("energy_readings")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Connection failed:", error.message);
    process.exitCode = 1;
    return;
  }

  console.log("DESUN Database Connected Successfully!");
  console.log("Rows returned:", data?.length ?? 0);
}

testConnection().catch(console.error);