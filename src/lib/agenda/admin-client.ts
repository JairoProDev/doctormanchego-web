import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getAgendaAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export const MANCHEGO_BUSINESS_SLUG =
  process.env.AGENDA_BUSINESS_SLUG?.trim() || "dr-victor-manchego";

export async function resolveManchegoBusinessId(
  client: SupabaseClient,
): Promise<string | null> {
  const { data, error } = await client
    .from("business_profiles")
    .select("id")
    .eq("slug", MANCHEGO_BUSINESS_SLUG)
    .maybeSingle();
  if (error || !data?.id) return null;
  return data.id as string;
}
