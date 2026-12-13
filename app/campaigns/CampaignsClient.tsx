
"use client";

import { useMemo, useState } from "react";

type Segment = {
  segment_id: number;
  segment_name: string;
  description: string | null;
  audienceSize: number;
};

type CampaignData = {
  totalContacts: number;
  totalSegments: number;
  eligibleContacts: number;
  lapsedAudience: number;
  repeatAudience: number;
  segments: Segment[];
  error: string | null;
};

type Campaign = {
  id: number;
  name: string;
  description: string;
  objective: string;
  channel: string;
  segmentName: string;
  audience: number;
  status: "Ready" | "Draft" | "Planned";
  type: string;
  subject: string;
  message: string;
  color: string;
};

type Props = {
  data: CampaignData;
};

export default function CampaignsClient({ data }: Props) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedCampaign, setSelectedCampaign] =
    useState<number | null>(null);

  const campaigns: Campaign[] = [
    {
      id: 1,
      name: "Summer Festival Comeback",
      description:
        "Reconnect with previous EVENTA attendees and encourage them to discover upcoming music experiences.",
      objective: "Reactivate inactive customers",
      channel: "Email",
      segmentName: "Lapsed Attendees",
      audience: data.lapsedAudience,
      status: "Ready",
      type: "Reactivation",
      subject: "We miss you! Discover what's coming next",
      message:
        "Invite previous attendees to explore upcoming festivals and exclusive music experiences.",
      color: "bg-violet-50 text-violet-700",
    },
    {
      id: 2,
      name: "New Music Experiences",
      description:
        "Build awareness of upcoming events among customers who have attended multiple EVENTA experiences.",
      objective: "Increase repeat attendance",
      channel: "Email",
      segmentName: "Repeat Music Attendees",
      audience: data.repeatAudience,
      status: "Draft",
      type: "Loyalty",
      subject: "Your next music experience starts here",
      message:
        "Share new concerts, festivals and music experiences with returning attendees.",
      color: "bg-blue-50 text-blue-700",
    },
    {
      id: 3,
      name: "First Purchase Follow-up",
      description:
        "Follow up with first-time buyers after their initial purchase and encourage a second purchase.",
      objective: "Increase customer retention",
      channel: "Email",
      segmentName: "First-time buyers",
      audience: data.eligibleContacts,
      status: "Planned",
      type: "Retention",
      subject: "Thanks for choosing EVENTA!",
      message:
        "A post-purchase communication designed to encourage customers to attend another EVENTA event.",
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  const filteredCampaigns = useMemo(() => {
    const term = search.toLowerCase().trim();

    return campaigns.filter((campaign) => {
      const matchesSearch =
        !term ||
        campaign.name.toLowerCase().includes(term) ||
        campaign.segmentName.toLowerCase().includes(term) ||
        campaign.objective.toLowerCase().includes(term);

      const matchesFilter =
        activeFilter === "All" || campaign.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter, data]);

  const selected = campaigns.find(
    (campaign) => campaign.id === selectedCampaign
  );

  const readyCampaigns = campaigns.filter(
    (campaign) => campaign.status === "Ready"
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-violet-600">
            MARKETING ACTIVATION
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Campaigns
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Plan targeted marketing campaigns using EVENTA customer data.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Customer data connected
        </div>
      </div>

      {/* Error */}
      {data.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Some campaign data could not be loaded: {data.error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total campaigns",
            value: campaigns.length,
            description: "Marketing initiatives",
            icon: "✉",
            color: "bg-violet-50 text-violet-600",
          },
          {
            label: "Ready campaigns",
            value: readyCampaigns,
            description: "Prepared for activation",
            icon: "✓",
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Available segments",
            value: data.totalSegments,
            description: "Dynamic customer groups",
            icon: "◈",
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Email eligible contacts",
            value: data.eligibleContacts,
            description: "Latest consent granted",
            icon: "◎",
            color: "bg-amber-50 text-amber-600",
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

      {/* Audience overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Audience overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Eligible contacts across EVENTA's dynamic segments.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              name: "Lapsed Attendees",
              count: data.lapsedAudience,
              description:
                "Previous attendees with no recent activity and valid email consent.",
              color: "bg-violet-500",
              background: "bg-violet-50",
            },
            {
              name: "Repeat Music Attendees",
              count: data.repeatAudience,
              description:
                "Customers with at least three event attendances in the last 12 months.",
              color: "bg-blue-500",
              background: "bg-blue-50",
            },
          ].map((segment) => (
            <div
              key={segment.name}
              className="rounded-xl border border-slate-100 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-800">
                  {segment.name}
                </h3>
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${segment.background} text-slate-700`}
                >
                  {segment.count} contacts
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {segment.description}
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${segment.color}`}
                  style={{
                    width: `${
                      data.eligibleContacts > 0
                        ? Math.min(
                            100,
                            (segment.count / data.eligibleContacts) * 100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Campaign list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Campaign library
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore planned marketing initiatives and their target audiences.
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
                placeholder="Search campaigns..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {["All", "Ready", "Draft", "Planned"].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeFilter === filter
                    ? "bg-violet-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredCampaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="flex flex-col justify-between gap-4 p-6 transition hover:bg-slate-50/70 lg:flex-row lg:items-center"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${campaign.color}`}
                >
                  ✉
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">
                      {campaign.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                        campaign.status === "Ready"
                          ? "bg-emerald-50 text-emerald-700"
                          : campaign.status === "Draft"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </div>

                  <p className="mt-1 max-w-2xl text-sm text-slate-500">
                    {campaign.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                    <span>◈ {campaign.segmentName}</span>
                    <span>✉ {campaign.channel}</span>
                    <span>◎ {campaign.type}</span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-5 lg:justify-end">
                <div className="text-left lg:text-right">
                  <p className="text-xl font-bold text-slate-900">
                    {campaign.audience}
                  </p>
                  <p className="text-xs text-slate-400">
                    Eligible contacts
                  </p>
                </div>

                <button
                  onClick={() =>
                    setSelectedCampaign(campaign.id)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                >
                  View details
                </button>
              </div>
            </div>
          ))}

          {filteredCampaigns.length === 0 && (
            <div className="px-6 py-14 text-center text-sm text-slate-500">
              No campaigns found. Try changing your search or filters.
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
          Showing {filteredCampaigns.length} of {campaigns.length} campaigns
        </div>
      </section>

      {/* Campaign details */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                  Campaign details
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selected.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selected.objective}
                </p>
              </div>

              <button
                onClick={() => setSelectedCampaign(null)}
                aria-label="Close campaign details"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Target audience</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {selected.audience}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Channel</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {selected.channel}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Status</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {selected.status}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Target segment
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selected.segmentName}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Suggested email subject
                </h3>
                <p className="mt-1 rounded-xl bg-violet-50 p-4 text-sm text-violet-800">
                  {selected.subject}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Campaign message
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {selected.message}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                This is a campaign planning preview. No emails have been sent.
                Only contacts with a valid, latest granted email consent are
                included in the eligible audience count.
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 p-5">
              <button
                onClick={() => setSelectedCampaign(null)}
                className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer note */}
      <p className="text-xs leading-5 text-slate-400">
        Campaign audiences are calculated using EVENTA's customer records and
        latest email consent. Campaign examples are planning concepts and do
        not represent actual marketing sends.
      </p>
    </div>
  );
}
