
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Contact = {
  contact_id: number;
  first_name: string | null;
  last_name: string | null;
  email_norm: string | null;
  phone_norm: string | null;
  city: string | null;
  lifecycle_stage: string | null;
  preferred_music_genre: string | null;
  merged_into: number | null;
  interactionCount: number;
  sourceCount: number;
  latestEmailConsent: string;
  needsReview: boolean;
};

type Review = {
  review_id: number;
  source_name: string;
  source_row_id: number;
  candidate_contact_id: number;
  review_reason: string;
  review_status: string;
  created_at: string;
  provisional_contact_id: number | null;
  match_method: string | null;
  match_status: string | null;
  candidate: Contact | null;
  provisional: Contact | null;
};

type DemoCase = {
  source_row_id: number;
  source_name: string;
  match_method: string;
  match_score: number | null;
  match_status: string;
  contact: {
    contact_id: number;
    first_name: string | null;
    last_name: string | null;
    email_norm: string | null;
    phone_norm: string | null;
  } | null;
  review_status: string | null;
};

const DEMO_IDS = [999991, 999992, 999993, 999994, 999995];

const DEMO_INFO: Record<
  number,
  { title: string; rule: string; explanation: string }
> = {
  999991: {
    title: "Exact email match",
    rule: "Rule 1 · Email",
    explanation:
      "The email matches an existing contact exactly after normalization. EVENTA links the record automatically.",
  },
  999992: {
    title: "Phone match without email",
    rule: "Rule 2 · Phone",
    explanation:
      "The new record has no email, but its phone number matches exactly one existing contact.",
  },
  999993: {
    title: "Same phone, different emails",
    rule: "Rule 3 · Manual review",
    explanation:
      "The phone number is shared, but the email addresses differ. EVENTA creates a review instead of merging automatically.",
  },
  999994: {
    title: "Same full name",
    rule: "Rule 4 · Manual review",
    explanation:
      "The full name matches an existing contact. A name alone is not enough to merge two people automatically.",
  },
  999995: {
    title: "No matching information",
    rule: "Rule 5 · New contact",
    explanation:
      "No existing contact matches the available information, so EVENTA creates a separate contact.",
  },
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function ContactsClient({
  contacts,
  reviews,
}: {
  contacts: Contact[];
  reviews: Review[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demoCases, setDemoCases] = useState<DemoCase[]>([]);
  const [loadingDemo, setLoadingDemo] = useState(true);

  async function loadDemoCases() {
    setLoadingDemo(true);

    try {
      const { data: links, error: linksError } = await supabase
        .from("contact_source_link")
        .select(
          "source_row_id, source_name, contact_id, match_method, match_score, match_status"
        )
        .in("source_row_id", DEMO_IDS);

      if (linksError) throw linksError;

      const contactIds = (links ?? []).map((link) => link.contact_id);

      let contactMap = new Map<number, DemoCase["contact"]>();

      if (contactIds.length > 0) {
        const { data: contactData, error: contactsError } = await supabase
          .from("contacts")
          .select(
            "contact_id, first_name, last_name, email_norm, phone_norm"
          )
          .in("contact_id", contactIds);

        if (contactsError) throw contactsError;

        contactMap = new Map(
          (contactData ?? []).map((contact) => [
            contact.contact_id,
            contact,
          ])
        );
      }

      const { data: reviewData, error: reviewError } = await supabase
        .from("identity_review_queue")
        .select("source_row_id, review_status")
        .in("source_row_id", DEMO_IDS);

      if (reviewError) throw reviewError;

      const reviewMap = new Map(
        (reviewData ?? []).map((review) => [
          review.source_row_id,
          review.review_status,
        ])
      );

      const cases: DemoCase[] = (links ?? [])
        .map((link) => ({
          source_row_id: link.source_row_id,
          source_name: link.source_name,
          match_method: link.match_method,
          match_score: link.match_score,
          match_status: link.match_status,
          contact: contactMap.get(link.contact_id) ?? null,
          review_status: reviewMap.get(link.source_row_id) ?? null,
        }))
        .sort((a, b) => a.source_row_id - b.source_row_id);

      setDemoCases(cases);
    } catch (err) {
      console.error("Could not load identity demo:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load identity demonstration."
      );
    } finally {
      setLoadingDemo(false);
    }
  }

  useEffect(() => {
    loadDemoCases();
  }, []);

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const fullName =
        `${contact.first_name ?? ""} ${contact.last_name ?? ""}`.toLowerCase();

      const matchesSearch = [
        fullName,
        contact.email_norm ?? "",
        contact.phone_norm ?? "",
        String(contact.contact_id),
      ].some((value) => value.toLowerCase().includes(search.toLowerCase()));

      const matchesFilter =
        filter === "all" ||
        (filter === "prospect" && contact.lifecycle_stage === "prospect") ||
        (filter === "review" && contact.needsReview) ||
        (filter === "merged" && contact.merged_into !== null);

      return matchesSearch && matchesFilter;
    });
  }, [contacts, search, filter]);

  const pendingReviews = reviews.length;

  const prospects = contacts.filter(
    (c) => c.lifecycle_stage === "prospect" && c.merged_into === null
  ).length;

  async function handleReview(
    reviewId: number,
    action: "approve" | "reject"
  ) {
    const actionText = action === "approve" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this identity match?`
    );

    if (!confirmed) return;

    setProcessingId(reviewId);
    setMessage("");
    setError("");

    const functionName =
      action === "approve"
        ? "eventa_approve_identity_review"
        : "eventa_reject_identity_review";

    try {
      const { error: rpcError } = await supabase.rpc(functionName, {
        p_review_id: reviewId,
      });

      if (rpcError) {
        throw new Error(`Supabase RPC error: ${rpcError.message}`);
      }

      const { data: updatedReview, error: verifyError } =
        await supabase
          .from("identity_review_queue")
          .select("review_status")
          .eq("review_id", reviewId)
          .single();

      if (verifyError) {
        throw new Error(
          `Could not verify the operation: ${verifyError.message}`
        );
      }

      const expectedStatus =
        action === "approve" ? "approved" : "rejected";

      if (updatedReview.review_status !== expectedStatus) {
        throw new Error(
          `The operation did not complete. Current status: ${updatedReview.review_status}`
        );
      }

      setMessage(
        action === "approve"
          ? "Identity match approved. Contacts have been merged."
          : "Identity match rejected. Contacts remain separate."
      );

      window.location.reload();
    } catch (err) {
      console.error("Identity review error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function resetIdentityDemo() {
    const confirmed = window.confirm(
      "This will delete the previous demo cases and recreate all five identity matching examples. Real EVENTA contacts will not be affected. Continue?"
    );

    if (!confirmed) return;

    setResettingDemo(true);
    setMessage("");
    setError("");

    try {
      const { error: rpcError } = await supabase.rpc(
        "eventa_reset_identity_demo"
      );

      if (rpcError) {
        throw new Error(
          `Could not reset demo data: ${rpcError.message}`
        );
      }

      const { data, error: verifyError } = await supabase
        .from("contact_source_link")
        .select("source_row_id, match_status")
        .in("source_row_id", DEMO_IDS);

      if (verifyError) {
        throw new Error(
          `Could not verify demo data: ${verifyError.message}`
        );
      }

      if (
        !data ||
        data.length !== 5 ||
        !DEMO_IDS.every((id) =>
          data.some((row) => row.source_row_id === id)
        )
      ) {
        throw new Error(
          "The five identity matching examples were not recreated correctly."
        );
      }

      setMessage("All five identity matching examples were recreated.");

      window.location.reload();
    } catch (err) {
      console.error("Demo reset error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Could not reset the demo data."
      );
    } finally {
      setResettingDemo(false);
    }
  }

  function statusLabel(status: string) {
    switch (status) {
      case "auto_matched":
        return "Automatically matched";
      case "pending_review":
        return "Pending manual review";
      case "new_contact":
        return "New contact created";
      default:
        return status.replaceAll("_", " ");
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case "auto_matched":
        return "bg-emerald-50 text-emerald-700";
      case "pending_review":
        return "bg-amber-50 text-amber-700";
      case "new_contact":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  return (
    <div className="min-w-0 space-y-7">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-400">
            WORKSPACE / CUSTOMER DATABASE
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Contacts
          </h1>
        </div>

        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          Customer data
        </span>
      </header>

      {/* INTRODUCTION */}
      <div>
        <p className="text-sm text-slate-500">Manage your audience</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Contact database
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Explore unified customer profiles, interactions and marketing consent.
        </p>
      </div>

      {/* FEEDBACK */}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Error: {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total contacts</p>
          <p className="mt-5 text-3xl font-bold text-slate-900">
            {contacts.filter((c) => c.merged_into === null).length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Active customer profiles
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Pending reviews</p>
          <p className="mt-5 text-3xl font-bold text-slate-900">
            {pendingReviews}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Identity records requiring review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Prospects</p>
          <p className="mt-5 text-3xl font-bold text-slate-900">
            {prospects}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Contacts in prospect lifecycle
          </p>
        </div>
      </div>

      {/* IDENTITY MATCHING DEMO */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
            Matching engine
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Identity Matching Demo
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Five examples showing how EVENTA identifies, reviews and creates
            customer profiles using different matching rules.
          </p>
        </div>

        {loadingDemo ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading identity matching examples...
          </div>
        ) : demoCases.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="font-semibold text-slate-800">
              No demonstration cases found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Use the button in Identity Review below to recreate the five
              examples.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {DEMO_IDS.map((id, index) => {
              const demo = demoCases.find(
                (item) => item.source_row_id === id
              );
              const info = DEMO_INFO[id];

              return (
                <div
                  key={id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                        Example {index + 1}
                      </p>
                      <h3 className="mt-1 font-bold text-slate-900">
                        {info.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {info.rule}
                      </p>
                    </div>

                    {demo ? (
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          demo.match_status
                        )}`}
                      >
                        {statusLabel(demo.match_status)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                        Missing example
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {info.explanation}
                  </p>

                  {demo ? (
                    <>
                      <div className="mt-4 rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Contact result
                        </p>

                        {demo.contact ? (
                          <>
                            <p className="mt-2 font-semibold text-slate-900">
                              {demo.contact.first_name}{" "}
                              {demo.contact.last_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Contact ID: #{demo.contact.contact_id}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {demo.contact.email_norm ?? "No email"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {demo.contact.phone_norm ?? "No phone"}
                            </p>
                          </>
                        ) : (
                          <p className="mt-2 text-sm text-red-600">
                            Contact details unavailable.
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-slate-500">
                          Method: {demo.match_method.replaceAll("_", " ")}
                        </span>

                        <span className="text-xs font-semibold text-slate-700">
                          {demo.match_score !== null
                            ? `Match score: ${demo.match_score}%`
                            : "No match score"}
                        </span>
                      </div>

                      {demo.match_status === "pending_review" && (
                        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                          Review status: {demo.review_status ?? "Pending"}
                          {" · "}
                          See Identity Review below to approve or reject.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-4 text-xs text-red-600">
                      This example has not been processed. Recreate the demo
                      data to run it again.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="text-xs text-slate-400">
          These examples use synthetic records and the actual EVENTA identity
          resolution function.
        </p>
      </section>

      {/* IDENTITY REVIEW */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Data quality
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Identity Review
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review possible duplicate contacts before merging them.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={resetIdentityDemo}
              disabled={resettingDemo || processingId !== null}
              className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
            >
              {resettingDemo
                ? "Recreating demo..."
                : "Clean test data and recreate"}
            </button>

            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              {pendingReviews} pending
            </span>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="text-3xl text-emerald-600">✓</div>
            <h3 className="mt-2 font-semibold text-slate-900">
              No pending identity reviews
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              All detected identity matches have been reviewed.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.review_id}
              className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Possible duplicate detected
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Review #{review.review_id} · Source: {review.source_name} ·
                    Record #{review.source_row_id}
                  </p>
                </div>

                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                  Manual review
                </span>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {[
                  {
                    title: "Existing contact",
                    contact: review.candidate,
                  },
                  {
                    title: "New source record",
                    contact: review.provisional,
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {item.title}
                    </p>

                    {item.contact ? (
                      <>
                        <p className="mt-3 font-bold text-slate-900">
                          {item.contact.first_name} {item.contact.last_name}
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                          Contact ID: #{item.contact.contact_id}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.contact.email_norm ?? "No email"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.contact.phone_norm ?? "No phone"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.contact.city ?? "No city"}
                        </p>
                      </>
                    ) : (
                      <p className="mt-3 text-sm text-red-500">
                        Contact information unavailable
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl bg-violet-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                  Review reason
                </p>
                <p className="mt-1 text-sm text-violet-900">
                  {review.review_reason.replaceAll("_", " ")}
                </p>
                <p className="mt-2 text-xs text-violet-700">
                  Match method: {review.match_method ?? "Not available"}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => handleReview(review.review_id, "reject")}
                  disabled={processingId !== null || resettingDemo}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {processingId === review.review_id
                    ? "Processing..."
                    : "Reject match"}
                </button>

                <button
                  onClick={() => handleReview(review.review_id, "approve")}
                  disabled={processingId !== null || resettingDemo}
                  className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  {processingId === review.review_id
                    ? "Processing..."
                    : "Approve & merge"}
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* SEARCH AND FILTERS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone or contact ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          >
            <option value="all">All contacts</option>
            <option value="prospect">Prospects</option>
            <option value="review">Pending review</option>
            <option value="merged">Merged contacts</option>
          </select>
        </div>
      </div>

      {/* CONTACT TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-slate-900">Contact database</h3>
            <p className="mt-1 text-xs text-slate-400">
              Unified records from all connected sources
            </p>
          </div>

          <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
            {filteredContacts.length} results
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Contact ID</th>
                <th className="px-5 py-4">Lifecycle</th>
                <th className="px-5 py-4">Interactions</th>
                <th className="px-5 py-4">Email consent</th>
                <th className="px-5 py-4">Sources</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredContacts.map((contact) => (
                <tr
                  key={contact.contact_id}
                  className="transition-colors hover:bg-violet-50/40"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                        {(contact.first_name?.[0] ?? "?").toUpperCase()}
                        {(contact.last_name?.[0] ?? "").toUpperCase()}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {contact.first_name} {contact.last_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {contact.email_norm ?? "No email"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {contact.phone_norm ?? "No phone"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-500">
                    #{contact.contact_id}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {contact.lifecycle_stage ?? "Unknown"}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {contact.interactionCount}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        contact.latestEmailConsent === "granted"
                          ? "bg-emerald-50 text-emerald-700"
                          : contact.latestEmailConsent === "denied"
                            ? "bg-red-50 text-red-700"
                            : contact.latestEmailConsent === "withdrawn"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {contact.latestEmailConsent === "granted"
                        ? "Granted"
                        : contact.latestEmailConsent === "denied"
                          ? "Denied"
                          : contact.latestEmailConsent === "withdrawn"
                            ? "Withdrawn"
                            : "No record"}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-600">
                    {contact.sourceCount}
                  </td>

                  <td className="px-5 py-4">
                    {contact.merged_into !== null ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        Merged into #{contact.merged_into}
                      </span>
                    ) : contact.needsReview ? (
                      <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                        Review needed
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-medium text-slate-600">
                      No contacts found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </p>
        </div>
      </div>

      <footer className="pb-3 text-center text-xs text-slate-400">
        EVENTA CRM · Customer data workspace
      </footer>
    </div>
  );
}
