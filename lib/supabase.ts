import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
console.log("Supabase URL:", process.env.SUPABASE_URL);
console.log("Supabase Service Role Key:", process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 8), "...");

export const supabase = createClient(supabaseUrl, supabaseKey);

