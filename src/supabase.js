import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  "https://duqlmdgerstowloazcoy.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_jncNYabZYC8Jy4KE9GTtRw_8Zj8uW9z";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
