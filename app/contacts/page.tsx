
import { supabase } from "@/lib/supabase";
import ContactsClient from "./ContactsClient";

export const instant = false;

export default async function ContactsPage() {
  const [
    contactsResult,
    interactionsResult,
    consentsResult,
    sourcesResult,
    reviewsResult,
  ] = await Promise.all([
    supabase
      .from("contacts")
      .select(
        "contact_id, first_name, last_name, email_norm, phone_norm, city, lifecycle_stage, preferred_music_genre, merged_into"
      )
      .order("contact_id"),

    supabase
      .from("interactions")
      .select("contact_id, interaction_type"),

    supabase
      .from("consents")
      .select("contact_id, channel, status, consented_at"),

    supabase
      .from("contact_source_link")
      .select("contact_id, source_name, source_row_id, match_method, match_status"),

    supabase
      .from("identity_review_queue")
      .select("candidate_contact_id, review_status, review_reason"),
  ]);

  const error =
    contactsResult.error ||
    interactionsResult.error ||
    consentsResult.error ||
    sourcesResult.error ||
    reviewsResult.error;

  if (error) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">Contacts</h1>
        <p className="mt-4 text-red-500">
          Error loading contacts: {error.message}
        </p>
      </main>
    );
  }

  const interactions = interactionsResult.data ?? [];
  const consents = consentsResult.data ?? [];
  const sources = sourcesResult.data ?? [];
  const reviews = reviewsResult.data ?? [];

  const contacts = (contactsResult.data ?? []).map((contact) => {
    const contactInteractions = interactions.filter(
      (item) => item.contact_id === contact.contact_id
    );

    const contactConsents = consents
      .filter(
        (item) =>
          item.contact_id === contact.contact_id &&
          item.channel === "email"
      )
      .sort(
        (a, b) =>
          new Date(b.consented_at).getTime() -
          new Date(a.consented_at).getTime()
      );

    const contactSources = sources.filter(
      (item) => item.contact_id === contact.contact_id
    );

    const contactReviews = reviews.filter(
      (item) => item.candidate_contact_id === contact.contact_id &&
        item.review_status === "pending"
    );

    return {
      ...contact,
      interactionCount: contactInteractions.length,
      sourceCount: contactSources.length,
      latestEmailConsent: contactConsents[0]?.status ?? "no_record",
      needsReview: contactReviews.length > 0,
    };
  });

  return <ContactsClient contacts={contacts} />;
}
