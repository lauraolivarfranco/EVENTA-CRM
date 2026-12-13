
import { supabase } from "@/lib/supabase";

export const instant = false;

const tables = [
  "contacts",
  "contact_source_link",
  "interactions",
  "events",
  "consents",
  "segments",
  "segment_repeat_music_attendees",
  "segment_lapsed_attendees",
  "journeys",
  "journey_entries",
  "identity_review_queue",
  "source_ticketing",
  "source_registration",
  "source_website",
];

export default async function TestSupabase() {
  const results = await Promise.all(
    tables.map(async (table) => {
      const { count, error } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });

      return {
        table,
        count,
        success: !error,
        error: error?.message || null,
      };
    })
  );

  const successful = results.filter((item) => item.success).length;
  const failed = results.filter((item) => !item.success).length;
  const totalRecords = results.reduce(
    (sum, item) => sum + (item.count ?? 0),
    0
  );

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-8">

        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">
            EVENTA CRM
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Supabase Connection Test
          </h1>
          <p className="mt-2 text-slate-500">
            Database connectivity and table verification.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Tables checked</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {tables.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Successful</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {successful}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total records</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalRecords}
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Database tables
            </h2>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              failed === 0
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}>
              {failed === 0 ? "All systems operational" : `${failed} errors`}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {results.map((item) => (
              <div
                key={item.table}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium text-slate-800">
                    {item.table}
                  </p>
                  {item.error && (
                    <p className="mt-1 text-xs text-red-600">
                      {item.error}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-500">
                    {item.count ?? "—"} records
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.success
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}>
                    {item.success ? "Connected" : "Error"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-center text-sm text-slate-400">
          EVENTA CRM · Database diagnostic panel
        </footer>

      </div>
    </main>
  );
}
