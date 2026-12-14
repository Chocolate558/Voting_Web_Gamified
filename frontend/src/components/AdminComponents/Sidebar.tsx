import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import {
  ArrowRightIcon,
  ArrowRightStartOnRectangleIcon,
  Bars2Icon,
  ExclamationTriangleIcon,
  LifebuoyIcon,
  LockClosedIcon,
  SparklesIcon,
  UserCircleIcon,
} from "@heroicons/react/16/solid";
import { useAuth } from "../../components/auth/AuthContext";
import { useVotingStatus } from "../../lib/queries/admin.queries";

const links = [
  { to: "/admin", label: "Dashboard", icon: LifebuoyIcon, end: true },
  { to: "/admin/voters", label: "Voters", icon: UserCircleIcon, end: false},
  { to: "/admin/candidates", label: "Candidates", icon: UserCircleIcon, end: false },
  { to: "/admin/results", label: "Live Results", icon: Bars2Icon, end: false },
];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: votingOpen } = useVotingStatus();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const openLogoutModal = () => {
    setIsShaking(false);
    setIsModalVisible(true);
  };

  const closeLogoutModal = () => {
    setIsModalVisible(false);
    setIsShaking(false);
  };

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleConfirmClick = () => {
    closeLogoutModal();
    logout();
    navigate("/", { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col bg-slate-900 text-slate-300 transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600">
              <SparklesIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Fresher Welcome</p>
              <p className="text-xs text-slate-400">Admin Console</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <LockClosedIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-linear-to-r from-indigo-500/20 to-violet-500/10 text-white shadow-inner ring-1 ring-indigo-500/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3">
          <Link
            to="/voting"
            className="mt-3 flex w-full items-center justify-between rounded-xl bg-slate-800/70 p-3 hover:bg-slate-900"
          >
            <span className="text-sm">To Voting Page</span>
            <ArrowRightIcon className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={openLogoutModal}
            className="mt-3 flex w-full items-center justify-between rounded-xl bg-slate-800/70 p-3 hover:bg-slate-900"
          >
            <span className="text-sm">Logout</span>
            <ArrowRightStartOnRectangleIcon className="h-5 w-5" />
          </button>

          <div className="mt-3 rounded-xl bg-slate-800/70 p-3">
            <div className="flex items-center gap-2">
              <span
                className={`relative flex h-2.5 w-2.5 ${
                  votingOpen ? "" : "opacity-50"
                }`}
              >
                {votingOpen && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    votingOpen ? "bg-emerald-500" : "bg-slate-500"
                  }`}
                />
              </span>
              <span className="text-xs font-semibold text-white">
                {votingOpen ? "Voting is LIVE" : "Voting paused"}
              </span>
            </div>
            {/* <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
              <RadioIcon className="h-3 w-3" />
              {state.candidates.filter((c) => c.status === "active").length} active
              candidates
            </p> */}
          </div>
        </div>
      </aside>

      {isModalVisible && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={triggerShake}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onAnimationEnd={() => setIsShaking(false)}
            className={`w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center text-slate-100 shadow-2xl ${
              isShaking ? "animate-modal-shake" : ""
            }`}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
              <ExclamationTriangleIcon className="h-6 w-6" />
            </div>

            <h2 id="logout-modal-title" className="mt-1 text-base font-bold text-white">
              Are you sure you want to logout?
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Final check: are you really sure you want to end your admin session?
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={closeLogoutModal}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClick}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500"
              >
                Yes, logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}