
"use client";

import { useMemo, useState } from "react";

type Interaction = {
  interaction_id: number;
  contact_id: number;
  event_id: number | null;
  occurred_at: string;
  interaction_type: string;
  amount_eur: number | null;
  channel: string | null;
  source_name: string | null;
  details: string | null;
  contacts:
    | {
        first_name: string | null;
        last_name: string | null;
        email_norm: string | null;
      }
    | {
        first_name: string | null;
        last_name: string | null;
        email_norm: string | null;
      }[]
    | null;
  events:
    | {
        event_name: string | null;
        city: string | null;
        music_genre: string | null;
      }
    | {
        event_name: string | null;
        city: string | null;
        music_genre: string | null;
      }[]
    | null;
};

type Props = {
  interactions: Interaction[];
  error: string | null;
};

const typeLabels: Record<string, string> = {
  purchase: "Purchase",
  registration: "Registration",
  attendance: "Attendance",
  website_signup: "Website sign-up",
  newsletter_signup: "Newsletter sign-up",
};

const typeStyles: Record<string, string> = {
  purchase: "bg-emerald-50 text-emerald-700",
  registration: "bg-blue-50 text-blue-700",
  attendance: "bg-violet-50 text-violet-700",
  website_signup: "bg-amber-50 text-amber-700",
  newsletter_signup: "bg-pink-50 text-pink-700",
};

const filters = [
  { label: "All interactions", value: "all" },
  { label: "Purchases", value: "purchase" },
  { label: "Registrations", value: "registration" },
  { label: "Attendance", value: "attendance" },
  { label: "Website sign-ups", value: "website_signup" },
  { label: "Newsletter sign-ups", value: "newsletter_signup" },
];

function getRelatedRecord<T>(value: T | T[] | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function InteractionsClient({
  interactions,
  error,
}: Props) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const stats = useMemo(() => {
    const count = (type: string) =>
      interactions.filter((item) => item.interaction_type === type).length;

    return [
      {
        label: "Total interactions",
        value: interactions.length,
        description: "All recorded activities",
        icon: "↗",
        color: "bg-violet-50 text-violet-600",
      },
      {
        label: "Purchases",
        value: count("purchase"),
        description: "Ticket transactions",
        icon: "€",
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Registrations",
        value: count("registration"),
        description: "Event registrations",
        icon: "✎",
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Attendance",
        value: count("attendance"),
        description: "Recorded event visits",
        icon: "✓",
        color: "bg-amber-50 text-amber-600",
      },
    ];
  }, [interactions]);

  const typeBreakdown = useMemo(() => {
    const order = [
      "purchase",
      "registration",
      "website_signup",
      "newsletter_signup",
      "attendance",
    ];

    return order.map((type) => ({
      type,
      label: typeLabels[type],
      count: interactions.filter(
        (item) => item.interaction_type === type
      ).length,
    }));
  }, [interactions]);

  const filteredInteractions = useMemo(() => {
    const term = search.toLowerCase().trim();

    return interactions.filter((item) => {
      const contact = getRelatedRecord(item.contacts);
      const event = getRelatedRecord(item.events);

      const fullName = `${contact?.first_name ?? ""} ${
        contact?.last_name ?? ""
      }`.toLowerCase();

      const matchesSearch =
        !term ||
        fullName.includes(term) ||
        (contact?.email_norm ?? "").toLowerCase().includes(term) ||
        (event?.event_name ?? "").toLowerCase().includes(term) ||
        item.interaction_type.toLowerCase().includes(term) ||
        String(item.contact_id).includes(term);

      const matchesFilter =
        activeFilter === "all" ||
        item.interaction_type === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [interactions, search, activeFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-violet-600">
            CUSTOMER ACTIVITY
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Interactions
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track every interaction between EVENTA and its customers.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Connected to database
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load all interactions: {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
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
                  {stat.value.toLocaleString("en-GB")}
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

      {/* Interaction breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Interaction overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Distribution of customer activities by interaction type.
          </p>
        </div>

        <div className="space-y-5">
          {typeBreakdown.map((item) => {
            const percentage =
              interactions.length > 0
                ? (item.count / interactions.length) * 100
                : 0;

            return (
              <div key={item.type}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        typeStyles[item.type]
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-700">
                    {item.count}
                    <span className="ml-2 font-normal text-slate-400">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interaction history */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Interaction history
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Complete record of customer activities.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts or events..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((filter) => (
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
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Interaction</th>
                <th className="px-6 py-4">Event</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Channel</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredInteractions.map((item) => {
                const contact = getRelatedRecord(item.contacts);
                const event = getRelatedRecord(item.events);

                const name =
                  [contact?.first_name, contact?.last_name]
                    .filter(Boolean)
                    .join(" ") || `Contact #${item.contact_id}`;

                return (
                  <tr
                    key={item.interaction_id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">
                        {name}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        {contact?.email_norm || `ID: ${item.contact_id}`}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          typeStyles[item.interaction_type] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {typeLabels[item.interaction_type] ??
                          item.interaction_type}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700">
                        {event?.event_name || "—"}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        {event?.city || event?.music_genre || ""}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {formatDate(item.occurred_at)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.channel || item.source_name || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-slate-800">
                      {item.amount_eur !== null
                        ? `${Number(item.amount_eur).toFixed(2)} €`
                        : "—"}
                    </td>
                  </tr>
                );
              })}

              {filteredInteractions.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No interactions found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>
            Showing {filteredInteractions.length} of {interactions.length} interactions
          </span>
          <span>EVENTA CRM · Customer activity records</span>
        </div>
      </section>
    </div>
  );
}
