import { useMemo, useState } from "react";
import {
  MagnifyingGlassCircleIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import Avatar from "./Avatar";
import { useVoters, useCreateCandidates } from "../../lib/queries/admin.queries";
import { ApiError } from "../../api/apiClient";
import { DEPARTMENTS } from "../../lib/utils";

interface Props {
  existingAdmissionIds: Set<string>;
  onClose: () => void;
  onAdded: () => void;
}

export default function AddCandidateModal({
  existingAdmissionIds,
  onClose,
  onAdded,
}: Props) {
  const { data: voters = [], isLoading } = useVoters();
  const createMutation = useCreateCandidates();

  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [validationError, setValidationError] = useState<string | null>(null);

  const eligibleVoters = useMemo(
    () => voters.filter((v) => !existingAdmissionIds.has(v.admission_id)),
    [voters, existingAdmissionIds],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eligibleVoters.filter((v) => {
      if (dept !== "all" && v.department !== dept) return false;
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.admission_id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [eligibleVoters, search, dept]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((v) => selected.has(v.voter_id));

  const toggleOne = (voterId: string) => {
    setValidationError(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(voterId)) next.delete(voterId);
      else next.add(voterId);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setValidationError(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filtered.forEach((v) => next.delete(v.voter_id));
      } else {
        filtered.forEach((v) => next.add(v.voter_id));
      }
      return next;
    });
  };

  const handleSubmit = () => {
    if (selected.size === 0) {
      setValidationError("Select at least one voter.");
      return;
    }
    setValidationError(null);

    const voterIds = Array.from(selected);
    // Clear any stale partial-failure message from a previous attempt.
    createMutation.reset();
    createMutation.mutate(voterIds, {
      onSuccess: (results) => {
        const failures = results.filter(
          (r): r is PromiseRejectedResult => r.status === "rejected",
        );
        if (failures.length === 0) {
          onAdded();
          return;
        }
        // Keep only the ones that failed, so a retry covers just those.
        const next = new Set(selected);
        results.forEach((r, i) => {
          if (r.status === "fulfilled") next.delete(voterIds[i]);
        });
        setSelected(next);
      },
    });
  };

  // Compose a single user-facing error string from the various failure sources.
  const displayError = (() => {
    if (validationError) return validationError;
    if (createMutation.error) {
      const err = createMutation.error;
      return err instanceof ApiError
        ? `Failed (${err.status}): ${err.message}`
        : err instanceof Error
          ? err.message
          : "Failed to add candidates.";
    }
    if (createMutation.data) {
      const failures = createMutation.data.filter(
        (r): r is PromiseRejectedResult => r.status === "rejected",
      );
      if (failures.length > 0) {
        const reason = failures[0].reason;
        const detail =
          reason instanceof ApiError
            ? `${reason.status}: ${reason.message}`
            : reason instanceof Error
              ? reason.message
              : "Unknown error";
        return `${failures.length} of ${createMutation.data.length} failed (${detail}). The successful ones were added — retry the rest.`;
      }
    }
    return null;
  })();

  const saving = createMutation.isPending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-candidate-title"
        className="flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2
              id="add-candidate-title"
              className="text-base font-semibold text-slate-900"
            >
              Add candidates
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pick registered voters to run in the election.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row">
          <div className="relative flex-1">
            <MagnifyingGlassCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={saving}
              placeholder="Search by name or student ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
            />
          </div>
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 sm:w-48"
          >
            <option value="all">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleAllVisible}
              disabled={filtered.length === 0 || saving}
              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Select all visible ({filtered.length})
          </label>
          <span className="text-slate-500">{selected.size} selected</span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="px-6 py-16 text-center text-sm text-slate-500">
              Loading voters…
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-semibold text-slate-800">
                {eligibleVoters.length === 0
                  ? "Every voter is already a candidate"
                  : "No voters match your filters"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {eligibleVoters.length === 0
                  ? "There's nobody left to add."
                  : "Try adjusting your search or department."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((v) => {
                const isSelected = selected.has(v.voter_id);
                return (
                  <li
                    key={v.voter_id}
                    className={`transition ${
                      isSelected ? "bg-indigo-50/50" : "hover:bg-slate-50/60"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-3 px-5 py-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleOne(v.voter_id)}
                        disabled={saving}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        aria-label={`Select ${v.name}`}
                      />
                      <Avatar name={v.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {v.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          <span className="font-mono">{v.admission_id}</span>
                          {" · "}
                          {v.department}
                          {v.gender && (
                            <span className="ml-1.5 inline-flex rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                              {v.gender}
                            </span>
                          )}
                        </p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3">
          {displayError && (
            <div className="mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {displayError}
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || selected.size === 0}
              className="rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Adding…"
                : selected.size === 0
                  ? "Add candidates"
                  : `Add ${selected.size} candidate${selected.size === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}