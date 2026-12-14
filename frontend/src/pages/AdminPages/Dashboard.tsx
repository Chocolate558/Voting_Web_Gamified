import { Link } from "react-router";
import { AcademicCapIcon, UserCircleIcon, VideoCameraIcon, TrophyIcon, ArrowRightCircleIcon } from "@heroicons/react/16/solid";
import { useCandidates, useVoters, useVotes } from "../../lib/queries/admin.queries";
import StatCard from "../../components/AdminComponents/StatCard"
import LiveResults from "../../components/AdminComponents/LiveResults";
import { formatNumber } from "../../lib/utils";
import { useMemo } from "react";
import type { Voter, Votes, Candidate } from "../../api/adminApi";

// all three hooks??
export default function Dashboard() {
  const { data: candidateData } = useCandidates();
  const candidates = useMemo(() => (candidateData ?? []) as Candidate[], [candidateData]);

  const { data: voterData } = useVoters();
  const voters = useMemo(() => (voterData ?? []) as Voter[], [voterData]);

  const { data: votesData } = useVotes();
  const votes = useMemo(() => (votesData ?? {}) as Votes, [votesData]);
  
  const totalVotes = Object.values(votes).reduce((sum, val) => sum + val, 0);
  // const activeCount = candidates.filter((c) => c.status === "active").length;
  const kingCandidates = candidateData?.filter(c => c.category == 'king').length;
  const queenCandidates = candidateData?.filter(c => c.category == 'queen').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total candidates"
          value={String(candidates.length)}
          hint={`${kingCandidates} king candidates and ${queenCandidates} queen candidates`}
          icon={UserCircleIcon}
          accent="indigo"
        />
        <StatCard
          label="Valid Voters"
          value={formatNumber(voters.length)}
          hint="Total valid voters"
          icon={TrophyIcon}
          accent="amber"
        />
        <StatCard
          label="Total votes"
          value={formatNumber(totalVotes)}
          hint="Across all candidates"
          icon={VideoCameraIcon}
          accent="emerald"
        />
        {/* <StatCard
          label="Leading candidate"
          value={leader ? leader.name.split(" ")[0] : "—"}
          hint={leader ? `${formatNumber(leader.votes)} votes` : "No votes yet"}
          icon={TrophyIcon}
          accent="amber"
        /> */}
        <StatCard
          label="Voting status"
          // value={votingOpen ? "Live" : "Paused"}
          // hint={votingOpen ? "Results updating in real time" : "Voters cannot cast votes"}
          value="Live"
          hint="Results updating in real time"
          icon={AcademicCapIcon}
          accent="sky"
        />
      </div>

      {/* <div className="grid grid-cols-1 gap-6 xl:grid-cols-3"> */}
      <div className="">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Live results</h2>
              <p className="text-xs text-slate-500">Top contenders right now</p>
            </div>
            <Link
              to="/admin/results"
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              View all
              <ArrowRightCircleIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
          <LiveResults candidates={candidates} votes={votes} limit={5} />
        </section>

        {/* <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent activity</h2>
            <p className="text-xs text-slate-500">Vote stream from the live event</p>
          </div>

          {events.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-slate-700">No votes yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Votes will appear here as they come in.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {events.slice(0, 7).map((e) => (
                <li key={e.id} className="flex items-center gap-3">
                  <Avatar name={e.candidateName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {e.candidateName}
                    </p>
                    <p className="text-xs text-slate-500">{timeAgo(e.at)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                    +{e.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section> */}
      </div>

      {/* <section className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">Quick actions</h2>
            <p className="text-xs text-slate-500">
              Register a new fresher or review the full candidate list.
            </p>
          </div>
          <div className="flex w-full gap-3 sm:w-auto">
            <Link
              to="/admin/candidates"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 sm:flex-none"
            >
              <PlusCircleIcon className="h-4 w-4" />
              Add candidate
            </Link>
            <Link
              to="/admin/results"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none"
            >
              Live results
            </Link>
          </div>
        </div>
      </section> */}
    </div>
  );
}