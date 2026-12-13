
"use client";

import { useMemo, useState } from "react";

type Metric = {
  id: string;
  name: string;
  description: string;
  value: number;
  total: number;
  percentage: number;
  issueCount: number;
  issueLabel: string;
};

type DataQualityData = {
  metrics: Metric[];
  totalContacts: number;
  totalSourceRecords: number;
  linkedSourceRecords: number;
  totalConsents: number;
  duplicatedLinks: number;
  error: string | null;
};

export default function DataQualityClient({
  data,
}: {
  data: DataQualityData;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredMetrics = useMemo(() => {
    return data.metrics.filter((metric) => {
      const matchesSearch =
        metric.name.toLowerCase().includes(search.toLowerCase()) ||
        metric.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "issues" && metric.issueCount > 0) ||
        (filter === "good" && metric.issueCount === 0);

      return matchesSearch && matchesFilter;
    });
  }, [data.metrics, search, filter]);

  const averageQuality =
    data.metrics.length > 0
      ? data.metrics.reduce((sum, metric) => sum + metric.percentage, 0) /
        data.metrics.length
      : 0;

  const metricsWithIssues = data.metrics.filter(
    (metric) => metric.issueCount > 0
  ).length;

  function getStatus(percentage: number) {
    if (percentage >= 90) {
      return {
        label: "Excellent",
        color: "bg-emerald-100 text-emerald-700",
        bar: "bg-emerald-500",
      };
    }

    if (percentage >= 70) {
      return {
        label: "Good",
        color: "bg-blue-100 text-blue-700",
        bar: "bg-blue-500",
      };
    }

    if (percentage >= 40) {
      return {
        label: "Needs attention",
        color: "bg-amber-100 text-amber-700",
        bar: "bg-amber-500",
      };
    }

    return {
      label: "Critical",
      color: "bg-red-100 text-red-700",
      bar: "bg-red-500",
    };
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600">
          <span className="h-2 w-2 rounded-full bg-violet-600" />
          DATA MANAGEMENT
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Data Quality
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Monitor the reliability, completeness and consistency of EVENTA&apos;s CRM data.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
            <span className="font-semibold text-slate-900">
              {data.totalContacts}
            </span>{" "}
            active contacts monitored
          </div>
        </div>
      </div>

      {/* Error */}
      {data.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Error loading data: {data.error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Average quality score</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-bold text-slate-900">
              {averageQuality.toFixed(1)}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Average of the six indicators
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Metrics requiring attention</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {metricsWithIssues}/6
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Indicators with detected issues
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Source records</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.totalSourceRecords}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Across three original data sources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Consent records</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data.totalConsents}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Recorded email and marketing decisions
          </p>
        </div>
      </div>

      {/* Metrics */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Quality indicators
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Six indicators calculated from the current Supabase database.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="Search metrics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
            >
              <option value="all">All metrics</option>
              <option value="issues">Needs attention</option>
              <option value="good">No detected issues</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {filteredMetrics.map((metric) => {
            const status = getStatus(metric.percentage);

            return (
              <div
                key={metric.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {metric.name}
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-slate-500">
                      {metric.description}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="mt-6 flex items-end justify-between">
                  <span className="text-3xl font-bold text-slate-900">
                    {metric.percentage.toFixed(1)}%
                  </span>

                  <span className="text-sm text-slate-500">
                    {metric.value} / {metric.total}
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${status.bar}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, metric.percentage))}%`,
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">
                    {metric.issueLabel}
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    {metric.issueCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredMetrics.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No metrics match your search.
          </div>
        )}
      </section>

      {/* Technical overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-slate-900">Data infrastructure overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of the source data connected to EVENTA&apos;s CRM.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Original source records
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data.totalSourceRecords}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Linked records
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data.linkedSourceRecords}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Duplicate source links
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data.duplicatedLinks}
            </p>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="rounded-2xl border border-violet-100 bg-violet-50/60 p-5">
        <h2 className="font-semibold text-slate-900">
          About these metrics
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Metrics are calculated from the current database records each time
          this page is loaded. Duplicate contacts are flagged for investigation
          and are not automatically merged. Email validity checks format only,
          not whether an inbox exists. Consent coverage measures recorded
          email decisions, not marketing eligibility. A granted and current
          consent must still be checked before activation.
        </p>
      </section>
    </div>
  );
}
