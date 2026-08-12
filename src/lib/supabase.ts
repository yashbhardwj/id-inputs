import { createClient } from "@supabase/supabase-js";

// Initialize the Supabase client
// Note: In a real app, these would come from environment variables.
// For this setup, we'll use placeholders. The user will need to configure their .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseKey);
