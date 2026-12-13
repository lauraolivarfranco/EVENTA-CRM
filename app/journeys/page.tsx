
import { supabase } from "@/lib/supabase";
import JourneysClient from "./JourneysClient";

export const instant = false;

export default async function JourneysPage() {
  const [
    { data: journeys, error: journeysError },
    { data: entries, error: entriesError },
    { data: contacts, error: contactsError },
  ] = await Promise.all([
    supabase
      .from("journeys")
      .select("*")
      .order("created_at", { ascending: false }),

    supabase
      .from("journey_entries")
      .select("*")
      .order("entered_at", { ascending: false }),

    supabase
      .from("contacts")
      .select("contact_id, first_name, last_name, email_norm"),
  ]);

  const errors = [
    journeysError,
    entriesError,
    contactsError,
  ].filter(Boolean);

  const contactMap = new Map(
    (contacts ?? []).map((contact) => [
      contact.contact_id,
      contact,
    ])
  );

  const enrichedEntries = (entries ?? []).map((entry) => {
    const contact = contactMap.get(entry.contact_id);

    return {
      ...entry,
      contact_name: contact
        ? `${contact.first_name ?? ""} ${contact.last_name ?? ""}`.trim()
        : `Contact #${entry.contact_id}`,
      contact_email: contact?.email_norm ?? null,
    };
  });

  return (
    <JourneysClient
      journeys={journeys ?? []}
      entries={enrichedEntries}
      error={
        errors.length
          ? errors.map((item) => item?.message).join(" | ")
          : null
      }
    />
  );
}
