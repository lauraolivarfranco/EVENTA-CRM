
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Dashboard", href: "/", icon: "▦" },
  { name: "Contacts", href: "/contacts", icon: "◎" },
  { name: "Interactions", href: "/interactions", icon: "↗" },
  { name: "Segments", href: "/segments", icon: "◈" },
  { name: "Campaigns", href: "/campaigns", icon: "✉" },
  { name: "Journeys", href: "/journeys", icon: "⟳" },
  { name: "Data Quality", href: "/data-quality", icon: "◉" },
  {name: "Database", href: "/health", icon: "▤"}
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#17172f] px-5 py-7 text-white">

      {/* BRAND */}
      <div className="mb-12 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-xl font-bold shadow-lg shadow-violet-500/20">
          E
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">
            EVENTA
          </h1>
          <p className="text-xs tracking-wider text-slate-400">
            CUSTOMER PLATFORM
          </p>
        </div>
      </div>

      {/* NAVIGATION */}
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                active
                  ? "bg-violet-500 font-semibold text-white shadow-lg shadow-violet-500/20"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* DATABASE STATUS */}
      <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <span className="text-emerald-400">●</span>
          Database connected
        </div>

        <p className="text-xs leading-5 text-slate-400">
          EVENTA customer data workspace
        </p>
      </div>

      {/* FOOTER */}
      <p className="mt-5 px-2 text-[10px] text-slate-500">
        EVENTA CRM · 2026
      </p>
    </aside>
  );
}
