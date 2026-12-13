
import { supabase } from "@/lib/supabase";
import CampaignsClient from "./CampaignsClient";

export const instant = false;

export default async function CampaignsPage() {
  const [
    { data: segments, error: segmentsError },
    { data: contacts, error: contactsError },
    { data: consents, error: consentsError },
    { data: lapsed, error: lapsedError },
    { data: repeat, error: repeatError },
  ] = await Promise.all([
    supabase
      .from("segments")
      .select("segment_id, segment_name, description")
      .order("segment_id"),

    supabase
      .from("contacts")
      .select("contact_id, email_norm, lifecycle_stage"),

    supabase
      .from("consents")
      .select("contact_id, channel, status, consented_at, recorded_at, consent_id")
      .eq("channel", "email")
      .order("consented_at", { ascending: false })
      .order("recorded_at", { ascending: false })
      .order("consent_id", { ascending: false }),

    supabase
      .from("segment_lapsed_attendees")
      .select("contact_id"),

    supabase
      .from("segment_repeat_music_attendees")
      .select("contact_id"),
  ]);

  const errors = [
    segmentsError,
    contactsError,
    consentsError,
    lapsedError,
    repeatError,
  ].filter(Boolean);

  const latestConsent = new Map<number, string>();

  for (const consent of consents ?? []) {
    if (!latestConsent.has(consent.contact_id)) {
      latestConsent.set(consent.contact_id, consent.status);
    }
  }

  const eligibleContacts = (contacts ?? []).filter(
    (contact) =>
      contact.email_norm &&
      latestConsent.get(contact.contact_id) === "granted"
  );

  const eligibleIds = new Set(
    eligibleContacts.map((contact) => contact.contact_id)
  );

  const lapsedIds = new Set(
    (lapsed ?? []).map((item) => item.contact_id)
  );

  const repeatIds = new Set(
    (repeat ?? []).map((item) => item.contact_id)
  );

  const lapsedAudience = eligibleContacts.filter((contact) =>
    lapsedIds.has(contact.contact_id)
  ).length;

  const repeatAudience = eligibleContacts.filter((contact) =>
    repeatIds.has(contact.contact_id)
  ).length;

  const campaignData = {
    totalContacts: contacts?.length ?? 0,
    totalSegments: segments?.length ?? 0,
    eligibleContacts: eligibleContacts.length,
    lapsedAudience,
    repeatAudience,
    segments: (segments ?? []).map((segment) => ({
      ...segment,
      audienceSize:
        segment.segment_name === "Lapsed Attendees"
          ? lapsedAudience
          : segment.segment_name === "Repeat Music Attendees"
            ? repeatAudience
            : 0,
    })),
    error: errors.length
      ? errors.map((item) => item?.message).join(" | ")
      : null,
  };

  return <CampaignsClient data={campaignData} />;
}
