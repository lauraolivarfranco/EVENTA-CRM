
"use client";

import { useMemo, useState } from "react";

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

export default function ContactsClient({
  contacts,
}: {
  contacts: Contact[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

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

  const pendingReviews = contacts.filter((c) => c.needsReview).length;
  const prospects = contacts.filter(
    (c) => c.lifecycle_stage === "prospect"
  ).length;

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

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total contacts
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-xl text-violet-700">
              ◎
            </div>
          </div>
          <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {contacts.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Unified customer profiles
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Pending reviews
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-xl text-amber-700">
              !
            </div>
          </div>
          <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {pendingReviews}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Identity records requiring review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Prospects
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-700">
              ↗
            </div>
          </div>
          <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {prospects}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Contacts in prospect lifecycle
          </p>
        </div>
      </div>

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
            <h3 className="font-bold text-slate-900">
              Contact database
            </h3>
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

                  {/* CONTACT */}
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

                  {/* ID */}
                  <td className="px-5 py-4 font-medium text-slate-500">
                    #{contact.contact_id}
                  </td>

                  {/* LIFECYCLE */}
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {contact.lifecycle_stage ?? "Unknown"}
                    </span>
                  </td>

                  {/* INTERACTIONS */}
                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {contact.interactionCount}
                  </td>

                  {/* CONSENT */}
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

                  {/* SOURCES */}
                  <td className="px-5 py-4 font-medium text-slate-600">
                    {contact.sourceCount}
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4">
                    {contact.merged_into !== null ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        Merged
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
                  <td
                    colSpan={7}
                    className="px-5 py-14 text-center"
                  >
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
