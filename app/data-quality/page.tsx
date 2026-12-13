
import { supabase } from "@/lib/supabase";
import DataQualityClient from "./DataQualityClient";

export const instant = false;

export default async function DataQualityPage() {
  const [
    { data: contacts, error: contactsError },
    { data: links, error: linksError },
    { data: consents, error: consentsError },
    { data: ticketing, error: ticketingError },
    { data: registration, error: registrationError },
    { data: website, error: websiteError },
  ] = await Promise.all([
    supabase
      .from("contacts")
      .select("contact_id, first_name, last_name, email_norm, phone_norm, merged_into"),

    supabase
      .from("contact_source_link")
      .select("contact_id, source_name, source_row_id"),

    supabase
      .from("consents")
      .select("contact_id, channel, status"),

    supabase
      .from("source_ticketing")
      .select("source_row_id"),

    supabase
      .from("source_registration")
      .select("source_row_id"),

    supabase
      .from("source_website")
      .select("source_row_id"),
  ]);

  const errors = [
    contactsError,
    linksError,
    consentsError,
    ticketingError,
    registrationError,
    websiteError,
  ].filter(Boolean);

  const allContacts = contacts ?? [];

  // Exclude contacts that have already been merged.
  const activeContacts = allContacts.filter(
    (contact) => contact.merged_into === null
  );

  const totalContacts = activeContacts.length;

  // 1. Completeness: contacts with both email and phone.
  const completeContacts = activeContacts.filter(
    (contact) => contact.email_norm && contact.phone_norm
  ).length;

  // 2. Email validity: email addresses with a valid format.
  const contactsWithEmail = activeContacts.filter(
    (contact) => contact.email_norm
  );

  const validEmails = contactsWithEmail.filter((contact) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email_norm!)
  ).length;

  // 3. Duplicate rate: contacts involved in repeated emails or phones.
  const emailCounts = new Map<string, number>();
  const phoneCounts = new Map<string, number>();

  activeContacts.forEach((contact) => {
    if (contact.email_norm) {
      emailCounts.set(
        contact.email_norm,
        (emailCounts.get(contact.email_norm) ?? 0) + 1
      );
    }

    if (contact.phone_norm) {
      phoneCounts.set(
        contact.phone_norm,
        (phoneCounts.get(contact.phone_norm) ?? 0) + 1
      );
    }
  });

  const duplicateContacts = activeContacts.filter(
    (contact) =>
      (contact.email_norm &&
        (emailCounts.get(contact.email_norm) ?? 0) > 1) ||
      (contact.phone_norm &&
        (phoneCounts.get(contact.phone_norm) ?? 0) > 1)
  ).length;

  // 4. Identity resolution: source records linked to a contact.
  const totalSourceRecords =
    (ticketing?.length ?? 0) +
    (registration?.length ?? 0) +
    (website?.length ?? 0);

  const linkedSourceRecords = links?.length ?? 0;

  // 5. Consent coverage: contacts with at least one email consent record.
  const contactsWithEmailConsent = new Set(
    (consents ?? [])
      .filter((consent) => consent.channel === "email")
      .map((consent) => consent.contact_id)
  );

  const consentCoverage = activeContacts.filter((contact) =>
    contactsWithEmailConsent.has(contact.contact_id)
  ).length;

  // 6. Data consistency: contacts with a first name, last name,
  // and at least one contact method.
  const consistentContacts = activeContacts.filter(
    (contact) =>
      contact.first_name?.trim() &&
      contact.last_name?.trim() &&
      (contact.email_norm || contact.phone_norm)
  ).length;

  // Check for source records linked more than once.
  const sourceKeys = new Set<string>();
  let duplicatedLinks = 0;

  (links ?? []).forEach((link) => {
    const key = `${link.source_name}-${link.source_row_id}`;

    if (sourceKeys.has(key)) {
      duplicatedLinks++;
    } else {
      sourceKeys.add(key);
    }
  });

  const metrics = [
    {
      id: "completeness",
      name: "Completeness",
      description: "Contacts with both an email address and a phone number.",
      value: completeContacts,
      total: totalContacts,
      percentage:
        totalContacts > 0
          ? (completeContacts / totalContacts) * 100
          : 0,
      issueCount: totalContacts - completeContacts,
      issueLabel: "Contacts missing email or phone",
    },
    {
      id: "email-validity",
      name: "Email Validity",
      description: "Contacts with an email address in a valid format.",
      value: validEmails,
      total: contactsWithEmail.length,
      percentage:
        contactsWithEmail.length > 0
          ? (validEmails / contactsWithEmail.length) * 100
          : 0,
      issueCount: contactsWithEmail.length - validEmails,
      issueLabel: "Invalid email formats",
    },
    {
        id: "duplicate-rate",
        name: "Duplicate-free Rate",
        description: "Percentage of active contacts without detected duplicate email addresses or phone numbers.",
        value: totalContacts - duplicateContacts,
        total: totalContacts,
        percentage:
            totalContacts > 0
            ? ((totalContacts - duplicateContacts) / totalContacts) * 100
            : 0,
        issueCount: duplicateContacts,
        issueLabel: "Potential duplicate contacts",
    },
    {
      id: "identity-resolution",
      name: "Identity Resolution",
      description: "Source records successfully linked to a CRM contact.",
      value: linkedSourceRecords,
      total: totalSourceRecords,
      percentage:
        totalSourceRecords > 0
          ? (linkedSourceRecords / totalSourceRecords) * 100
          : 0,
      issueCount: totalSourceRecords - linkedSourceRecords,
      issueLabel: "Unlinked source records",
    },
    {
      id: "consent-coverage",
      name: "Consent Coverage",
      description: "Contacts with at least one recorded email consent decision. This does not mean all have granted consent.",
      value: consentCoverage,
      total: totalContacts,
      percentage:
        totalContacts > 0
          ? (consentCoverage / totalContacts) * 100
          : 0,
      issueCount: totalContacts - consentCoverage,
      issueLabel: "Contacts without an email consent record",
    },
    {
      id: "data-consistency",
      name: "Data Consistency",
      description: "Contacts with a first name, last name, and at least one contact method.",
      value: consistentContacts,
      total: totalContacts,
      percentage:
        totalContacts > 0
          ? (consistentContacts / totalContacts) * 100
          : 0,
      issueCount: totalContacts - consistentContacts,
      issueLabel: "Contacts with incomplete basic information",
    },
  ];

  const data = {
    metrics,
    totalContacts,
    totalSourceRecords,
    linkedSourceRecords,
    totalConsents: consents?.length ?? 0,
    duplicatedLinks,
    error: errors.length
      ? errors.map((item) => item?.message).join(" | ")
      : null,
  };

  return <DataQualityClient data={data} />;
}
