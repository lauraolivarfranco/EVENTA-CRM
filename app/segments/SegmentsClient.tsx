
"use client";

import { useMemo, useState } from "react";

type Segment = {
  segment_id: number;
  segment_name: string;
  description: string | null;
  criteria: Record<string, unknown> | null;
};

type Contact = {
  contact_id: number;
  first_name: string | null;
  last_name: string | null;
  email_norm: string | null;
};

type RepeatContact = {
  contact_id: number;
  email_norm: string | null;
  phone_norm: string | null;
  attendance_count: number;
  last_attendance: string | null;
};

type LapsedContact = {
  contact_id: number;
  email_norm: string | null;
  phone_norm: string | null;
  last_attendance: string | null;
  last_interaction: string | null;
  inactivity_period: string | null;
};

type Props = {
  segments: Segment[];
  repeatContacts: RepeatContact[];
  lapsedContacts: LapsedContact[];
  contacts: Contact[];
  error: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getSegmentType(name: string) {
  return name.toLowerCase().includes("repeat") ? "repeat" : "lapsed";
}

export default function SegmentsClient({
  segments,
  repeatContacts,
  lapsedContacts,
  contacts,
  error,
}: Props) {
  const [search, setSearch] = useState("");
  const [selectedSegmentId, setSelectedSegmentId] = useState<number | null>(
    null
  );

  const contactMap = useMemo(
    () => new Map(contacts.map((contact) => [contact.contact_id, contact])),
    [contacts]
  );

  const segmentData = useMemo(
    () =>
      segments.map((segment) => {
        const type = getSegmentType(segment.segment_name);
        const members =
          type === "repeat" ? repeatContacts : lapsedContacts;

        return {
          ...segment,
          type,
          count: members.length,
        };
      }),
    [segments, repeatContacts, lapsedContacts]
  );

  const filteredSegments = segmentData.filter((segment) =>
    `${segment.segment_name} ${segment.description ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const totalMembers = new Set([
    ...repeatContacts.map((item) => item.contact_id),
    ...lapsedContacts.map((item) => item.contact_id),
  ]).size;

  const selectedSegment = segments.find(
    (segment) => segment.segment_id === selectedSegmentId
  );

  const selectedType = selectedSegment
    ? getSegmentType(selectedSegment.segment_name)
    : null;

  const selectedMembers =
    selectedType === "repeat"
      ? repeatContacts
      : selectedType === "lapsed"
        ? lapsedContacts
        : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-violet-600">
            AUDIENCE MANAGEMENT
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Segments
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Group customers into meaningful audiences based on their behaviour.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Database connected
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load all segment data: {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total segments
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {segments.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Defined customer audiences
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Contacts in segments
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {totalMembers}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Unique contacts across all audiences
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
          <p className="text-sm font-medium text-slate-500">
            Largest segment
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {segmentData.length > 0
              ? Math.max(...segmentData.map((item) => item.count))
              : 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Contacts in the largest audience
          </p>
        </div>
      </div>

      {/* Segment cards */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your audiences
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a segment to explore its members and criteria.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search segments..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {filteredSegments.map((segment) => {
            const isRepeat = segment.type === "repeat";
            const selected = selectedSegmentId === segment.segment_id;

            return (
              <button
                key={segment.segment_id}
                onClick={() =>
                  setSelectedSegmentId(
                    selected ? null : segment.segment_id
                  )
                }
                className={`rounded-2xl border bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                  selected
                    ? "border-violet-400 ring-2 ring-violet-100"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                      isRepeat
                        ? "bg-violet-50 text-violet-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {isRepeat ? "♫" : "↻"}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isRepeat
                        ? "bg-violet-50 text-violet-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {isRepeat ? "Loyalty" : "Re-engagement"}
                  </span>
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {segment.segment_name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {segment.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-3xl font-bold text-slate-900">
                      {segment.count}
                    </p>
                    <p className="text-xs text-slate-400">contacts</p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-400">
                      {isRepeat
                        ? "Customer loyalty"
                        : "Customer retention"}
                    </span>
                    <span className="text-violet-600">
                      {selected ? "Selected ✓" : "View audience →"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {filteredSegments.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 lg:col-span-2">
              No segments found.
            </div>
          )}
        </div>
      </section>

      {/* Selected segment details */}
      {selectedSegment && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              AUDIENCE DETAILS
            </p>
            <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedSegment.segment_name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedSegment.description}
                </p>
              </div>

              <span className="w-fit rounded-full bg-violet-50 px-3 py-1.5 text-sm font-semibold text-violet-700">
                {selectedMembers.length} contacts
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Segment criteria
              </p>

              {selectedType === "repeat" ? (
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  <li>• At least 3 event attendances.</li>
                  <li>• Attendance within the last 12 months.</li>
                  <li>• Based on recorded EVENTA attendance interactions.</li>
                </ul>
              ) : (
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  <li>• Previous event attendance.</li>
                  <li>• No interaction in the last 180 days.</li>
                  <li>• Valid email marketing consent is required.</li>
                </ul>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Email</th>
                  {selectedType === "repeat" ? (
                    <>
                      <th className="px-6 py-4">Attendances</th>
                      <th className="px-6 py-4">Last attendance</th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-4">Last attendance</th>
                      <th className="px-6 py-4">Last interaction</th>
                    </>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {selectedMembers.map((member) => {
                  const contact = contactMap.get(member.contact_id);

                  const name = contact
                    ? [contact.first_name, contact.last_name]
                        .filter(Boolean)
                        .join(" ")
                    : `Contact #${member.contact_id}`;

                  return (
                    <tr
                      key={member.contact_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {name || `Contact #${member.contact_id}`}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          ID: {member.contact_id}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {contact?.email_norm || member.email_norm || "—"}
                      </td>

                      {selectedType === "repeat" ? (
                        <>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                            {(member as RepeatContact).attendance_count}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {formatDate(
                              (member as RepeatContact).last_attendance
                            )}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {formatDate(
                              (member as LapsedContact).last_attendance
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {formatDate(
                              (member as LapsedContact).last_interaction
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}

                {selectedMembers.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No contacts currently meet the criteria for this segment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400">
            Audience membership is calculated from the Supabase segment views.
          </div>
        </section>
      )}

      {/* Information section */}
      <section className="rounded-2xl border border-violet-100 bg-violet-50/60 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-violet-600">
            ✦
          </div>
          <div>
            <h3 className="font-bold text-slate-900">
              Why customer segmentation matters
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              EVENTA can use behavioural segments to create more relevant
              marketing campaigns. Loyal attendees can receive early access
              to new events, while lapsed attendees can be targeted with
              re-engagement campaigns. Marketing communications must always
              respect each contact&apos;s consent preferences.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
