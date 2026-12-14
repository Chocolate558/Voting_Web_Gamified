import { useMemo, useState } from "react";
import { TrophyIcon } from "@heroicons/react/16/solid";
import type { Candidate, Votes } from "../../api/adminApi";
import Avatar from "./Avatar";
import { formatNumber } from "../../lib/utils";

interface LiveResultsProps {
  candidates: Candidate[];
  votes: Votes;
  limit?: number;
  defaultView?: "split" | "king" | "queen";
}

function CandidateCategoryTable({
  title,
  subtitle,
  items,
  votes,
  firstTitle,
  secondTitle,
  accent,
}: {
  title: string;
  subtitle: string;
  items: Candidate[];
  votes: Votes;
  firstTitle: "King" | "Queen";
  secondTitle: "Prince" | "Princess";
  accent: "indigo" | "rose";
}) {
  const badgeStyles = {
    first:
      accent === "indigo"
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : "bg-amber-100 text-amber-800 border-amber-200",
    second:
      accent === "indigo"
        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
        : "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="px-4 py-10 text-center text-xs text-slate-500">
          No {title.toLowerCase()} yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5 font-semibold">#</th>
                <th className="px-4 py-2.5 font-semibold">Candidate</th>
                <th className="px-4 py-2.5 font-semibold">Title</th>
                <th className="px-4 py-2.5 text-right font-semibold">Votes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((c, index) => {
                const isFirst = index === 0;
                const isSecond = index === 1;
                const candidateVotes = votes[c.candidate_id] ?? 0;

                return (
                  <tr
                    key={c.candidate_id}
                    className={`transition hover:bg-slate-50/70 ${
                      isFirst ? "bg-amber-50/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3 text-xs font-bold tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.voters.name || ""} photoUrl={c.imagepath} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {c.voters.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {c.voters.department}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {isFirst ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeStyles.first}`}
                        >
                          <TrophyIcon className="h-3 w-3 text-amber-600" />
                          {firstTitle}
                        </span>
                      ) : isSecond ? (
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyles.second}`}
                        >
                          {secondTitle}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold tabular-nums text-slate-900">
                      {formatNumber(candidateVotes)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function LiveResults({
  candidates,
  votes,
  limit,
}: LiveResultsProps) {
  const [view, setView] = useState<"king" | "queen">("king");

  const { kings, queens } = useMemo(() => {
    const sorted = [...candidates].sort(
      (a, b) => (votes[b.candidate_id] ?? 0) - (votes[a.candidate_id] ?? 0)
    );
    const kingList = sorted.filter((c) => c.category === "king");
    const queenList = sorted.filter((c) => c.category === "queen");

    return {
      kings: typeof limit === "number" ? kingList.slice(0, limit) : kingList,
      queens: typeof limit === "number" ? queenList.slice(0, limit) : queenList,
    };
  }, [candidates, votes, limit]);

  return (
    <div className="space-y-4">
      {/* Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
          <button
            type="button"
            onClick={() => setView("king")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              view === "king"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            King Candidates
          </button>
          <button
            type="button"
            onClick={() => setView("queen")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              view === "queen"
                ? "bg-white text-rose-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Queen Candidates
          </button>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1">
        {view === "king" && (
          <CandidateCategoryTable
            title="King candidates"
            subtitle="Leading for King & Prince"
            items={kings}
            votes={votes}
            firstTitle="King"
            secondTitle="Prince"
            accent="indigo"
          />
        )}

        {view === "queen" && (
          <CandidateCategoryTable
            title="Queen candidates"
            subtitle="Leading for Queen & Princess"
            items={queens}
            votes={votes}
            firstTitle="Queen"
            secondTitle="Princess"
            accent="rose"
          />
        )}
      </div>
    </div>
  );
}
