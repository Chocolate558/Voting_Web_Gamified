import { useState } from "react";
import { ArrowPathRoundedSquareIcon } from "@heroicons/react/16/solid";
import LiveResults from "../../components/AdminComponents/LiveResults";
import ConfirmDialog from "../../components/AdminComponents/ConfirmDialog";
import { formatNumber } from "../../lib/utils";
import { useCandidates, useVotes } from "../../lib/queries/admin.queries";
import { useMemo } from "react";
import type { Candidate, Votes } from "../../api/adminApi";

export default function Results() {
  // const { state, toggleVoting } = useCandidates();
  const { data: candidatesData } = useCandidates();
  const candidates = useMemo(() => (candidatesData ?? []) as Candidate[], [candidatesData]);
  
  const { data: votesData } = useVotes();
  const votes = useMemo(() => (votesData ?? {}) as Votes, [votesData]);

  const [isModalVisible, setIsModalVisible] = useState(false);

  const totalVotes = candidates.reduce((sum, c) => sum + votes[c.candidate_id], 0);
  const ranked = [...candidates].sort((a, b) => votes[b.candidate_id] - votes[a.candidate_id]);

  const state = {
    votingOpen: true,
  }
  // const podium = ranked.slice(0, 3);

  // Arrange as [2nd, 1st, 3rd] for the classic podium look
  // const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean);

  // const heights = ["h-24", "h-32", "h-20"];
  // const medals = ["bg-slate-300 text-slate-700", "bg-amber-400 text-amber-950", "bg-orange-300 text-orange-900"];

  const closeModal = () => {
    setIsModalVisible(false);
  };

  const handlePauseVoting = () => {
    // Replace with your actual pause voting action / API call
    console.log("Voting session paused");
    closeModal();
  };

  function toggleVoting(): void {
    throw new Error("Function not implemented.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            {state.votingOpen && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex h-3 w-3 rounded-full ${
                state.votingOpen ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {state.votingOpen ? "Receiving live votes" : "Voting is paused"}
            </p>
            <p className="text-xs text-slate-500">
              {formatNumber(totalVotes)} total votes · results refresh automatically
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={toggleVoting}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none"
          >
            <ArrowPathRoundedSquareIcon className="h-4 w-4" />
            {state.votingOpen ? "Pause" : "Resume"}
          </button>
          <button
            onClick={() => setIsModalVisible(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 sm:flex-none"
          >
            <ArrowPathRoundedSquareIcon className="h-4 w-4" />
            Reset votes
          </button>
        </div>
      </div>

      {/* {podium.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-6 text-base font-bold text-slate-900">Top 3</h2>
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {podiumOrder.map((c) => {
              const realIndex = podium.findIndex((p) => p.id === c.id);
              return (
                <div key={c.id} className="flex w-24 flex-col items-center sm:w-32">
                  <div className="relative mb-2">
                    <Avatar name={c.name} photoUrl={c.photoUrl} size="lg" />
                    {realIndex === 0 && (
                      <UserCircleIcon className="absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 text-amber-400 drop-shadow" />
                    )}
                  </div>
                  <p className="w-full truncate text-center text-sm font-bold text-slate-900">
                    {c.name}
                  </p>
                  <p className="mb-2 text-xs font-semibold text-slate-500">
                    {formatNumber(c.votes)} votes
                  </p>
                  <div
                    className={`flex w-full items-start justify-center rounded-t-xl pt-2 text-sm font-extrabold ${heights[realIndex]} ${medals[realIndex]}`}
                  >
                    #{realIndex + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )} */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Full leaderboard</h2>
            <p className="text-xs text-slate-500">
              Sorted by current vote count
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {ranked.length} candidates
          </span>
        </div>
        <LiveResults candidates={candidates} votes={votes} />
      </section>

      {isModalVisible && 
        <ConfirmDialog
          title="Reset Voting"
          message="This action can not be undone"
          confirmPharse="RESET"
          confirmLabel="Reset votes"
          handleAction={handlePauseVoting}
          closeModal={() => setIsModalVisible(false)}
        />
      }
    </div>
  );
}