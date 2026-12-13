
import { supabase } from "@/lib/supabase";
import InteractionsClient from "./InteractionsClient";

export const instant = false;

export default async function InteractionsPage() {
  const { data: interactions, error } = await supabase
    .from("interactions")
    .select(`
      interaction_id,
      contact_id,
      event_id,
      occurred_at,
      interaction_type,
      amount_eur,
      channel,
      source_name,
      details,
      contacts (
        first_name,
        last_name,
        email_norm
      ),
      events (
        event_name,
        city,
        music_genre
      )
    `)
    .order("occurred_at", { ascending: false });

  if (error) {
    console.error("Error fetching interactions:", error);
  }

  return (
    <InteractionsClient
      interactions={interactions ?? []}
      error={error?.message ?? null}
    />
  );
}
