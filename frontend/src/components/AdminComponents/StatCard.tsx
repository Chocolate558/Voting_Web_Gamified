// src/components/StatCard.tsx
// import type { LucideIcon } from "@heroicons/react/16/solid";

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon: any;
  accent?: "indigo" | "emerald" | "amber" | "sky";
}

const accents = {
  indigo: "from-indigo-500 to-violet-600 shadow-indigo-500/30",
  emerald: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
  amber: "from-amber-500 to-orange-600 shadow-amber-500/30",
  sky: "from-sky-500 to-blue-600 shadow-sky-500/30",
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "indigo",
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 truncate text-xs text-slate-500">{hint}</p>}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white shadow-lg ${accents[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}