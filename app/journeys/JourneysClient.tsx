
"use client";

import { useMemo, useState } from "react";

type Journey = {
  journey_id: number;
  journey_name: string;
  description: string | null;
  trigger_event: string;
  wait_days: number;
  control_group_percentage: number;
  is_active: boolean;
  created_at: string;
};

type Entry = {
  entry_id: number;
  journey_id: number;
  contact_id: number;
  trigger_interaction_id: number | null;
  entered_at: string;
  scheduled_check_at: string;
  status: string;
  variant: string | null;
  exclusion_reason: string | null;
  processed_at: string | null;
  contact_name: string;
  contact_email: string | null;
};

type Props = {
  journeys: Journey[];
  entries: Entry[];
  error: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status?.toLowerCase()) {
    case "treatment":
      return "bg-emerald-50 text-emerald-700";
    case "control":
      return "bg-blue-50 text-blue-700";
    case "excluded":
      return "bg-red-50 text-red-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

function getReasonLabel(reason: string | null) {
  if (!reason) return "—";

  const labels: Record<string, string> = {
    missing_email: "Missing email",
    no_valid_email_consent: "No valid email consent",
    second_purchase_already_made: "Second purchase already made",
  };

  return labels[reason] ?? reason.replaceAll("_", " ");
}

export default function JourneysClient({
  journeys,
  entries,
  error,
}: Props) {
  const [selectedJourney, setSelectedJourney] = useState<number | null>(
    journeys[0]?.journey_id ?? null
  );

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");

  const currentJourney = journeys.find(
    (journey) => journey.journey_id === selectedJourney
  );

  const journeyEntries = useMemo(
    () =>
      entries.filter(
        (entry) => entry.journey_id === selectedJourney
      ),
    [entries, selectedJourney]
  );

  const stats = useMemo(() => {
    const treatment = journeyEntries.filter(
      (entry) => entry.status === "treatment"
    ).length;

    const control = journeyEntries.filter(
      (entry) => entry.status === "control"
    ).length;

    const excluded = journeyEntries.filter(
      (entry) => entry.status === "excluded"
    ).length;

    return {
      total: journeyEntries.length,
      treatment,
      control,
      excluded,
      eligible: treatment + control,
      processed: journeyEntries.filter(
        (entry) => entry.processed_at !== null
      ).length,
    };
  }, [journeyEntries]);

  const exclusionBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};

    journeyEntries
      .filter((entry) => entry.status === "excluded")
      .forEach((entry) => {
        const reason = entry.exclusion_reason || "Other";
        counts[reason] = (counts[reason] || 0) + 1;
      });

    return Object.entries(counts).map(([reason, count]) => ({
      reason,
      label: getReasonLabel(reason),
      count,
    }));
  }, [journeyEntries]);

  const filteredEntries = useMemo(() => {
    const term = search.toLowerCase().trim();

    return journeyEntries.filter((entry) => {
      const matchesSearch =
        !term ||
        entry.contact_name.toLowerCase().includes(term) ||
        (entry.contact_email ?? "").toLowerCase().includes(term) ||
        String(entry.contact_id).includes(term);

      const matchesFilter =
        activeFilter === "all" ||
        entry.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [journeyEntries, search, activeFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-violet-600">
            MARKETING AUTOMATION
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Customer Journeys
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Automate customer follow-ups based on their interactions with EVENTA.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Database connected
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load journey data: {error}
        </div>
      )}

      {/* Journey selector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Journey library
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select an automation to explore its configuration and performance.
          </p>
        </div>

        {journeys.length === 0 ? (
          <p className="text-sm text-slate-500">
            No journeys have been created yet.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {journeys.map((journey) => (
              <button
                key={journey.journey_id}
                onClick={() => {
                  setSelectedJourney(journey.journey_id);
                  setActiveFilter("all");
                  setSearch("");
                }}
                className={`rounded-xl border p-4 text-left transition ${
                  selectedJourney === journey.journey_id
                    ? "border-violet-300 bg-violet-50 ring-2 ring-violet-100"
                    : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-slate-900">
                    {journey.journey_name}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      journey.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {journey.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-5 text-slate-500">
                  {journey.description}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {currentJourney && (
        <>
          {/* Journey header */}
          <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                Selected automation
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {currentJourney.journey_name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {currentJourney.description}
              </p>
            </div>
            <span className="text-xs text-slate-400">
              Created {formatDate(currentJourney.created_at)}
            </span>
          </section>

          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total entries",
                value: stats.total,
                description: "Contacts who entered",
                icon: "↗",
                color: "bg-violet-50 text-violet-600",
              },
              {
                label: "Treatment group",
                value: stats.treatment,
                description: "Assigned to the journey",
                icon: "✓",
                color: "bg-emerald-50 text-emerald-600",
              },
              {
                label: "Control group",
                value: stats.control,
                description: "Held out for comparison",
                icon: "◈",
                color: "bg-blue-50 text-blue-600",
              },
              {
                label: "Excluded contacts",
                value: stats.excluded,
                description: "Did not meet eligibility rules",
                icon: "×",
                color: "bg-red-50 text-red-600",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Journey flow */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Journey workflow
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                The logic behind this automated customer journey.
              </p>
            </div>

            <div className="grid gap-3 lg:grid-cols-5">
              {[
                {
                  step: "01",
                  title: "Trigger",
                  value: "First purchase",
                  description: "Customer completes their first ticket purchase.",
                  color: "border-violet-200 bg-violet-50",
                },
                {
                  step: "02",
                  title: "Waiting period",
                  value: `${currentJourney.wait_days} days`,
                  description: "The system waits before checking eligibility.",
                  color: "border-blue-200 bg-blue-50",
                },
                {
                  step: "03",
                  title: "Eligibility",
                  value: "Email consent",
                  description: "Checks email availability and latest consent.",
                  color: "border-amber-200 bg-amber-50",
                },
                {
                  step: "04",
                  title: "Random split",
                  value: `${currentJourney.control_group_percentage}% control`,
                  description: "Eligible contacts are divided into two groups.",
                  color: "border-emerald-200 bg-emerald-50",
                },
                {
                  step: "05",
                  title: "Outcome",
                  value: "Treatment / Control",
                  description: "Treatment receives the planned follow-up; control is held out.",
                  color: "border-fuchsia-200 bg-fuchsia-50",
                },
              ].map((step, index) => (
                <div key={step.step} className="relative">
                  <div
                    className={`h-full rounded-xl border p-4 ${step.color}`}
                  >
                    <p className="text-xs font-bold text-slate-400">
                      STEP {step.step}
                    </p>
                    <h3 className="mt-3 font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {step.value}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {step.description}
                    </p>
                  </div>
                  {index < 4 && (
                    <span className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-lg font-bold text-violet-400 lg:block">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Performance */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Audience distribution
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Breakdown of all journey entries.
              </p>

              <div className="mt-6 space-y-5">
                {[
                  {
                    label: "Treatment",
                    count: stats.treatment,
                    color: "bg-emerald-500",
                  },
                  {
                    label: "Control",
                    count: stats.control,
                    color: "bg-blue-500",
                  },
                  {
                    label: "Excluded",
                    count: stats.excluded,
                    color: "bg-red-400",
                  },
                ].map((item) => {
                  const percentage =
                    stats.total > 0
                      ? (item.count / stats.total) * 100
                      : 0;

                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="font-semibold text-slate-800">
                          {item.count} ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Exclusion analysis
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Why some contacts did not qualify for the follow-up.
              </p>

              <div className="mt-5 space-y-4">
                {exclusionBreakdown.length > 0 ? (
                  exclusionBreakdown.map((item) => (
                    <div
                      key={item.reason}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className="rounded-lg bg-red-50 px-3 py-1 text-sm font-bold text-red-700">
                        {item.count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-sm text-slate-400">
                    No excluded contacts.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Entry history */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Journey participants
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Individual entry and eligibility records.
                  </p>
                </div>

                <div className="relative w-full lg:max-w-xs">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    ⌕
                  </span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search contacts..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  { label: "All", value: "all" },
                  { label: "Treatment", value: "treatment" },
                  { label: "Control", value: "control" },
                  { label: "Excluded", value: "excluded" },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      activeFilter === filter.value
                        ? "bg-violet-600 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Entry date</th>
                    <th className="px-6 py-4">Scheduled check</th>
                    <th className="px-6 py-4">Group</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Exclusion reason</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map((entry) => (
                    <tr
                      key={entry.entry_id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {entry.contact_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {entry.contact_email || `ID: ${entry.contact_id}`}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {formatDate(entry.entered_at)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {formatDate(entry.scheduled_check_at)}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {entry.variant || "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(entry.status)}`}
                        >
                          {entry.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {getReasonLabel(entry.exclusion_reason)}
                      </td>
                    </tr>
                  ))}

                  {filteredEntries.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-14 text-center text-sm text-slate-500"
                      >
                        No journey participants found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-500 sm:flex-row">
              <span>
                Showing {filteredEntries.length} of {journeyEntries.length} participants
              </span>
              <span>EVENTA CRM · Journey records</span>
            </div>
          </section>

          {/* Important note */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">
              Automation execution note
            </p>
            <p className="mt-1 text-sm leading-6 text-amber-800">
              This page displays the journey configuration and processed
              eligibility results stored in Supabase. Treatment and control
              assignments are recorded, but no actual emails are sent by
              this demonstration.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
