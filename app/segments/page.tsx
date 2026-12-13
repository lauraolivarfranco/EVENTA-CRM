
import { supabase } from "@/lib/supabase";
import SegmentsClient from "./SegmentsClient";

export const instant = false;

export default async function SegmentsPage() {
  const [
    { data: segments, error: segmentsError },
    { data: repeatContacts, error: repeatError },
    { data: lapsedContacts, error: lapsedError },
    { data: contacts, error: contactsError },
  ] = await Promise.all([
    supabase
      .from("segments")
      .select("segment_id, segment_name, description, criteria")
      .order("segment_id"),

    supabase
      .from("segment_repeat_music_attendees")
      .select("contact_id, email_norm, phone_norm, attendance_count, last_attendance"),

    supabase
      .from("segment_lapsed_attendees")
      .select("contact_id, email_norm, phone_norm, last_attendance, last_interaction, inactivity_period"),

    supabase
      .from("contacts")
      .select("contact_id, first_name, last_name, email_norm"),
  ]);

  const errors = [
    segmentsError,
    repeatError,
    lapsedError,
    contactsError,
  ].filter(Boolean);

  if (errors.length > 0) {
    console.error("Segments page errors:", errors);
  }

  return (
    <SegmentsClient
      segments={segments ?? []}
      repeatContacts={repeatContacts ?? []}
      lapsedContacts={lapsedContacts ?? []}
      contacts={contacts ?? []}
      error={errors.length > 0 ? errors.map((item) => item?.message).join(" | ") : null}
    />
  );
}
