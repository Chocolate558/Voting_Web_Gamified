import { useLocation } from "react-router";
import {
  DocumentCheckIcon,
  PauseCircleIcon,
  PlayCircleIcon,
} from "@heroicons/react/16/solid";
import {
  useVotingStatus,
  useToggleVotingStatus,
} from "../../lib/queries/admin.queries";
import ConfirmDialog from "./ConfirmDialog";
import { useState } from "react";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Overview of the fresher welcome voting",
  },
  "/candidates": {
    title: "Candidates",
    subtitle: "Add, edit and manage contestant profiles",
  },
  "/results": {
    title: "Live Results",
    subtitle: "Real-time vote tally, updated automatically",
  },
};

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation();
  const meta = titles[pathname] ?? titles["/"];

  const { data: votingOpen } = useVotingStatus();
  const { mutateAsync: toggleVoting, isPending } = useToggleVotingStatus();
  const [isModalVisible, setIsModalVisible] = useState(false);

  // useEffect(() => {
  //   async function fetchFunc() {
  //     const res = await adminApi.getVotingStatus();

  //     console.log("res: ", res);
  //   }

  //   fetchFunc();
  // }, []);

  console.log("votingOpen: ", votingOpen);

  const handleConfirm = async () => {
    await toggleVoting(!votingOpen); // awaited → ConfirmDialog can show loading
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            onClick={onMenu}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <DocumentCheckIcon className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {meta.subtitle}
            </p>
          </div>

          <button
            disabled={isPending}
            onClick={() => setIsModalVisible(true)}
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              votingOpen
                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
            }`}
          >
            {votingOpen ? (
              <>
                <PauseCircleIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Pause voting</span>
                <span className="sm:hidden">Pause</span>
              </>
            ) : (
              <>
                <PlayCircleIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Open voting</span>
                <span className="sm:hidden">Open</span>
              </>
            )}
          </button>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            AD
          </div>
        </div>
      </header>

      {isModalVisible && (
        <ConfirmDialog
          title={votingOpen ? "Pause Voting Session?" : "Open Voting Session?"}
          message={
            votingOpen
              ? "This action will temporarily pause the voting session."
              : "This action will open the voting session for all students."
          }
          confirmPharse={votingOpen ? "PAUSE" : "OPEN"}
          confirmLabel={votingOpen ? "Pause Voting" : "Open Voting"}
          handleAction={handleConfirm}
          closeModal={() => setIsModalVisible(false)}
        />
      )}
    </>
  );
}
