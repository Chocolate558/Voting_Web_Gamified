import { useMemo, useState } from "react";
import {
  PlusCircleIcon,
  MagnifyingGlassCircleIcon,
  UserCircleIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import Avatar from "../../components/AdminComponents/Avatar";
import AddCandidateModal from "../../components/AdminComponents/AddCandidateModal";
import EditCandidateModal from "../../components/AdminComponents/EditCandidateModal";
import { DEPARTMENTS, formatNumber } from "../../lib/utils";
import {
  useCandidates,
  useVotes,
  useDeleteCandidate,
} from "../../lib/queries/admin.queries";
import type { Candidate } from "../../api/adminApi";

type CategoryFilter = "all" | "king" | "queen";

function matchesCandidateFilters(
  candidate: Candidate,
  query: string,
  dept: string,
  categoryTab?: CategoryFilter
): boolean {
  if (categoryTab && categoryTab !== "all" && candidate.category !== categoryTab) {
    return false;
  }

  const name = candidate.name ?? "";
  const candidateDept = candidate.department ?? "";
  const admissionId = candidate.admission_id ?? "";

  if (dept !== "all" && candidateDept !== dept) return false;

  const q = query.trim().toLowerCase();
  if (!q) return true;

  return (
    name.toLowerCase().includes(q) ||
    candidateDept.toLowerCase().includes(q) ||
    admissionId.toLowerCase().includes(q)
  );
}

export default function Candidates() {
  const { data: candidates = [] } = useCandidates();
  const { data: votes = {} } = useVotes();

  // Filter & navigation state
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("all");
  const [categoryTab, setCategoryTab] = useState<CategoryFilter>("all");

  // Modal state
  const [addOpen, setAddOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [candidateToDelete, setCandidateToDelete] = useState<Candidate | null>(null);

  // Delete mutation — owns pending/error/invalidation
  const deleteMutation = useDeleteCandidate();

  const existingAdmissionIds = useMemo(() => {
    const ids = new Set<string>();
    for (const c of candidates) {
      if (c.admission_id) ids.add(c.admission_id);
    }
    return ids;
  }, [candidates]);

  const counts = useMemo(() => {
    const base = candidates.filter((c) => matchesCandidateFilters(c, query, dept));
    return {
      all: base.length,
      king: base.filter((c) => c.category === "king").length,
      queen: base.filter((c) => c.category === "queen").length,
    };
  }, [candidates, query, dept]);

  const filteredCandidates = useMemo(() => {
    return candidates
      .filter((c) => matchesCandidateFilters(c, query, dept, categoryTab))
      .sort(
        (a, b) => (votes[b.candidate_id] ?? 0) - (votes[a.candidate_id] ?? 0)
      );
  }, [candidates, query, dept, categoryTab, votes]);

  // Modals — once they use their own mutations, these can drop to
  // `setAddOpen(false)` / `setEditingCandidate(null)` with no refresh.
  const handleAdded = () => setAddOpen(false);
  const handleSavedEdit = () => setEditingCandidate(null);

  const openDeleteModal = (candidate: Candidate) => {
    deleteMutation.reset();
    setCandidateToDelete(candidate);
  };

  const closeDeleteModal = () => {
    if (deleteMutation.isPending) return;
    setCandidateToDelete(null);
    deleteMutation.reset();
  };

  const handleConfirmDelete = () => {
    if (!candidateToDelete) return;
    deleteMutation.mutate(candidateToDelete.candidate_id, {
      onSuccess: () => setCandidateToDelete(null),
    });
  };

  const deleteError =
    deleteMutation.error instanceof Error
      ? deleteMutation.error.message
      : deleteMutation.error
        ? "Failed to delete candidate."
        : null;

  return (
    <div className="space-y-5">
      {/* Search, Department Filter & Add Action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <MagnifyingGlassCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search candidates..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 sm:w-52"
          >
            <option value="all">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99]"
        >
          <PlusCircleIcon className="h-4 w-4" />
          Add candidate
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
          <button
            type="button"
            onClick={() => setCategoryTab("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              categoryTab === "all"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setCategoryTab("king")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              categoryTab === "king"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            King candidates ({counts.king})
          </button>
          <button
            type="button"
            onClick={() => setCategoryTab("queen")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              categoryTab === "queen"
                ? "bg-white text-rose-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Queen candidates ({counts.queen})
          </button>
        </div>

        <span className="text-xs text-slate-500">
          {categoryTab === "all"
            ? "Showing all candidates"
            : categoryTab === "king"
              ? "Showing King candidates"
              : "Showing Queen candidates"}
        </span>
      </div>

      {/* Candidates Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filteredCandidates.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <UserCircleIcon className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              No candidates found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try a different search, filter, or add a new candidate.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">Candidate</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 text-right font-semibold">Votes</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(filteredCandidates ?? []).map((candidate) => {
                  const candidateName = candidate.name;
                  const candidateDept = candidate.department;
                  const voteTotal = votes[candidate.candidate_id] ?? 0;
                  // const photoUrl = candidate.imagepath?.split("?v")[0] ?? null;

                  // if (candidateName === 'Thaw Lote See') {
                  //   console.log(photoUrl);
                  // }

                  return (
                    <tr
                      key={candidate.candidate_id}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={candidateName}
                            photoUrl={candidate.imagepath}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {candidateName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {candidate.admission_id || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-sm text-slate-600">
                        {candidateDept}
                      </td>

                      <td className="px-5 py-3.5 text-right text-sm font-bold text-slate-900 tabular-nums">
                        {formatNumber(voteTotal)}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingCandidate(candidate)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                            title="Edit candidate"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(candidate)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete candidate"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Candidate Modal */}
      {addOpen && (
        <AddCandidateModal
          existingAdmissionIds={existingAdmissionIds}
          onClose={() => setAddOpen(false)}
          onAdded={handleAdded}
        />
      )}

      {/* Edit Candidate Modal */}
      {editingCandidate && (
        <EditCandidateModal
          candidate={editingCandidate}
          onClose={() => setEditingCandidate(null)}
          onSaved={handleSavedEdit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {candidateToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete candidate
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold text-slate-900">
                    {candidateToDelete.name}
                  </span>{" "}
                  ({candidateToDelete.category})? This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {deleteError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteMutation.isPending}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}