
import { supabase } from "@/lib/supabase";

export const instant = false;

const activityColors: Record<string, string> = {
  purchase: "bg-violet-500",
  registration: "bg-blue-500",
  website_signup: "bg-emerald-500",
  newsletter_signup: "bg-amber-500",
  attendance: "bg-pink-500",
};

const activityNames: Record<string, string> = {
  purchase: "Ticket purchase",
  registration: "Event registration",
  website_signup: "Website signup",
  newsletter_signup: "Newsletter signup",
  attendance: "Event attendance",
};

export default async function Home() {
  const [
    contactsResult,
    interactionsResult,
    consentsResult,
    segmentsResult,
    lapsedResult,
    repeatResult,
    journeysResult,
    entriesResult,
  ] = await Promise.all([
    supabase.from("contacts").select("*", { count: "exact", head: true }),
    supabase.from("interactions").select("*", { count: "exact", head: true }),
    supabase.from("consents").select("status").eq("channel", "email"),
    supabase.from("segments").select("*", { count: "exact", head: true }),
    supabase.from("segment_lapsed_attendees").select("contact_id", { count: "exact", head: true }),
    supabase.from("segment_repeat_music_attendees").select("contact_id", { count: "exact", head: true }),
    supabase.from("journeys").select("*").eq("is_active", true),
    supabase.from("journey_entries").select("status"),
  ]);

  const errors = [
    contactsResult.error,
    interactionsResult.error,
    consentsResult.error,
    segmentsResult.error,
    lapsedResult.error,
    repeatResult.error,
    journeysResult.error,
    entriesResult.error,
  ].filter(Boolean);

  const consents = consentsResult.data ?? [];
  const granted = consents.filter((c) => c.status === "granted").length;
  const denied = consents.filter((c) => c.status === "denied").length;
  const consentTotal = granted + denied;
  const optInRate =
    consentTotal > 0 ? Math.round((granted / consentTotal) * 100) : 0;

  const { data: interactionData } = await supabase
    .from("interactions")
    .select("interaction_type, source_name");

  const activityCounts: Record<string, number> = {};

  (interactionData ?? []).forEach((item) => {
    activityCounts[item.interaction_type] =
      (activityCounts[item.interaction_type] ?? 0) + 1;
  });

  const activities = Object.entries(activityCounts)
    .map(([type, count]) => ({
      name: activityNames[type] ?? type.replaceAll("_", " "),
      source: type.includes("website") || type.includes("newsletter")
        ? "Website"
        : type === "purchase"
          ? "Ticketing"
          : "Registration",
      count,
      color: activityColors[type] ?? "bg-slate-500",
    }))
    .sort((a, b) => b.count - a.count);

  const maxActivity = Math.max(...activities.map((a) => a.count), 1);

  const segments = [
    {
      name: "Repeat Music Attendees",
      description: "At least 3 event attendances in the last 12 months",
      members: repeatResult.count ?? 0,
      color: "bg-violet-100 text-violet-700",
    },
    {
      name: "Lapsed Attendees",
      description: "Previous attendees inactive for 180+ days",
      members: lapsedResult.count ?? 0,
      color: "bg-amber-100 text-amber-700",
    },
  ];

  const journey = journeysResult.data?.[0];
  const entries = entriesResult.data ?? [];

  const treatment = entries.filter((e) => e.status === "treatment").length;
  const control = entries.filter((e) => e.status === "control").length;
  const excluded = entries.filter((e) => e.status === "excluded").length;

  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-w-0">
      {/* HEADER */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-400">
            WORKSPACE / OVERVIEW
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Dashboard
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            Live data
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            E
          </div>
        </div>
      </header>

      <div className="space-y-7">

        {/* WELCOME */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Welcome to EVENTA</p>
            <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Customer overview
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Understand your audience. Build better music experiences.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            CRM overview · {dateLabel}
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {errors.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Some dashboard data could not be loaded. Check the Supabase table permissions.
          </div>
        )}

        {/* STAT CARDS */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total contacts",
              value: contactsResult.count ?? 0,
              change: "Unified customer profiles",
              icon: "◎",
              color: "bg-violet-100 text-violet-700",
            },
            {
              label: "Total interactions",
              value: interactionsResult.count ?? 0,
              change: "Across 3 data sources",
              icon: "↗",
              color: "bg-blue-100 text-blue-700",
            },
            {
              label: "Email opt-ins",
              value: granted,
              change: `${optInRate}% of recorded email preferences`,
              icon: "✉",
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              label: "Active segments",
              value: segmentsResult.count ?? 0,
              change: "Updated dynamically",
              icon: "◈",
              color: "bg-amber-100 text-amber-700",
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
              <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* CHARTS */}
        <div className="grid gap-5 xl:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-900">Customer interactions</h4>
                <p className="mt-1 text-xs text-slate-400">Breakdown by interaction type</p>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-500">
                All sources
              </span>
            </div>

            <div className="mt-7 space-y-5">
              {activities.map((activity) => (
                <div key={activity.name}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium text-slate-700">{activity.name}</span>
                      <span className="ml-2 text-xs text-slate-400">{activity.source}</span>
                    </div>
                    <span className="font-semibold text-slate-700">{activity.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${activity.color}`}
                      style={{ width: `${(activity.count / maxActivity) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <p className="text-sm text-slate-400">No interactions recorded yet.</p>
              )}
            </div>
          </div>

          {/* CONSENT CARD */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="font-bold text-slate-900">Email consent</h4>
            <p className="mt-1 text-xs text-slate-400">Recorded newsletter preferences</p>

            <div className="my-8 flex justify-center">
              <div
                className="relative flex h-36 w-36 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#16a37b 0% ${optInRate}%, #f0a34a ${optInRate}% 100%)`,
                }}
              >
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold text-slate-900">{optInRate}%</span>
                  <span className="text-[10px] text-slate-400">Opt-in rate</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Granted
                </span>
                <strong>{granted}</strong>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Denied
                </span>
                <strong>{denied}</strong>
              </div>
              <p className="border-t border-slate-100 pt-3 text-xs leading-5 text-slate-400">
                Only contacts with valid email consent can enter email marketing audiences.
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div className="grid gap-5 xl:grid-cols-2">

          {/* SEGMENTS */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900">Dynamic segments</h4>
                <p className="mt-1 text-xs text-slate-400">Automatically updated audiences</p>
              </div>
              <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                {segmentsResult.count ?? 0} segments
              </span>
            </div>

            <div className="space-y-3">
              {segments.map((segment) => (
                <div key={segment.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{segment.name}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">{segment.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-slate-900">{segment.members}</p>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${segment.color}`}>
                      Members
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* JOURNEY */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900">Marketing journey</h4>
                <p className="mt-1 text-xs text-slate-400">
                  {journey?.journey_name ?? "No active journey"}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                journey
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}>
                {journey ? "Active" : "Inactive"}
              </span>
            </div>

            {journey && (
              <>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">1</div>
                    <div>
                      <p className="text-sm font-semibold">First purchase</p>
                      <p className="text-xs text-slate-400">
                        Journey trigger · {entries.length} entries
                      </p>
                    </div>
                  </div>
                  <div className="ml-4 h-5 border-l-2 border-dashed border-slate-200" />
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">2</div>
                    <div>
                      <p className="text-sm font-semibold">{journey.wait_days}-day waiting period</p>
                      <p className="text-xs text-slate-400">Check repeat purchases and consent</p>
                    </div>
                  </div>
                  <div className="ml-4 h-5 border-l-2 border-dashed border-slate-200" />
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">3</div>
                    <div>
                      <p className="text-sm font-semibold">Audience assignment</p>
                      <p className="text-xs text-slate-400">
                        {treatment} treatment · {control} control · {excluded} excluded
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
                  <div>
                    <p className="text-xl font-bold text-emerald-600">{treatment}</p>
                    <p className="text-[10px] text-slate-400">Treatment</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-700">{control}</p>
                    <p className="text-[10px] text-slate-400">Control</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-rose-500">{excluded}</p>
                    <p className="text-[10px] text-slate-400">Excluded</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <footer className="pb-3 text-center text-xs text-slate-400">
          EVENTA CRM · Customer data and activation workspace
        </footer>
      </div>
    </div>
  );
}
