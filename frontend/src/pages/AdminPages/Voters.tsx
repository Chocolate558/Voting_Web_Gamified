import {
  ArrowUpTrayIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassCircleIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
  UserCircleIcon,
} from "@heroicons/react/16/solid";
import Avatar from "../../components/AdminComponents/Avatar";
import { useRef, useState } from "react";
import {
  filenameFromDisposition,
  downloadBlob,
} from "../../lib/utils/download";
import { ApiError } from "../../api/apiClient";
import {
  useVoters,
  useImportVoters,
  useDeleteVoter,
  useDownloadVoterTemplate,
} from "../../lib/queries/admin.queries";
import type { Voter, VoterImportResult } from "../../api/adminApi";
import EditVoterModal from "../../components/AdminComponents/EditVoterModal";
import { DEPARTMENTS } from "../../lib/utils";
import ConfirmDialog from "../../components/AdminComponents/ConfirmBox";
import ImportReport from "../../components/AdminComponents/ImportReport";
import { validateVoterFile } from "../../lib/utils/ValidateImportFiles";

export default function Voters() {
  const { data: voters = [], isLoading } = useVoters();

  const importMutation = useImportVoters();
  const deleteMutation = useDeleteVoter();
  const downloadMutation = useDownloadVoterTemplate();

  // Local-only state for file-extension validation
  const [fileError, setFileError] = useState<string | null>(null);

  // Client-side validation report (shown instead of uploading when bad)
  const [clientValidation, setClientValidation] =
    useState<VoterImportResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  // Delete confirmation
  const [voterToDelete, setVoterToDelete] = useState<Voter | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Voter | null>(null);

  // Search / filters
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const totalVoters = voters.length;
  const totalVotes = voters.filter((v) => v.has_voted).length;
  const turnoutPercent = totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0;

  const filteredVoters = voters.filter((v) => {
    const q = search.trim().toLowerCase();
    if (
      q &&
      !v.name.toLowerCase().includes(q) &&
      !v.admission_id.toLowerCase().includes(q)
    ) {
      return false;
    }

    if (deptFilter !== "all" && v.department !== deptFilter) return false;

    switch (statusFilter) {
      case "voted":
        return v.has_voted;
      case "not-voted":
        return !v.has_voted;
      case "eligible":
        return !v.has_voted;
      case "ineligible":
        return v.has_voted;
      default:
        return true;
    }
  });

  const isFiltered =
    search.trim() !== "" || deptFilter !== "all" || statusFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setDeptFilter("all");
    setStatusFilter("all");
  };

  // --- Import -------------------------------------------------------------
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isValidating) return;

    importMutation.reset();
    setFileError(null);
    setClientValidation(null);

    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["xlsx", "xls", "csv"].includes(ext)) {
      setFileError("Please upload a .xlsx, .xls, or .csv file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsValidating(true);
    try {
      const validation = await validateVoterFile(file);

      if (validation.errors.length > 0) {
        setClientValidation({
          added: 0,
          updated: 0,
          skipped: validation.totalRows,
          errors: validation.errors,
        });
        return;
      }

      // Clean — safe to send to the backend.
      importMutation.mutate(file);
    } catch (err) {
      setFileError(
        err instanceof Error
          ? `Could not read file: ${err.message}`
          : "Could not read file."
      );
    } finally {
      setIsValidating(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // --- Download template --------------------------------------------------
  const handleDownloadTemplate = () => {
    downloadMutation.mutate(undefined, {
      onSuccess: (res) => {
        const filename = filenameFromDisposition(
          res.headers["content-disposition"],
          "voter-template.xlsx"
        );
        downloadBlob(res.data, filename);
      },
    });
  };

  // --- Modal --------------------------------------------------------------
  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (v: Voter) => {
    setEditing(v);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSaved = () => {
    closeModal();
  };

  // --- Delete -------------------------------------------------------------
  const openDeleteConfirm = (v: Voter) => {
    deleteMutation.reset();
    setVoterToDelete(v);
  };

  const closeDeleteConfirm = () => {
    if (deleteMutation.isPending) return;
    setVoterToDelete(null);
    deleteMutation.reset();
  };

  const confirmDelete = () => {
    if (!voterToDelete) return;
    deleteMutation.mutate(voterToDelete.voter_id, {
      onSuccess: () => setVoterToDelete(null),
    });
  };

  // --- Display strings ----------------------------------------------------
  const importReport = importMutation.data;

  const importErrorMsg =
    fileError ??
    (importMutation.error instanceof ApiError
      ? `Import failed (${importMutation.error.status}): ${importMutation.error.message}`
      : importMutation.error
        ? "Import failed. Please try again."
        : null);

  const dismissImportError = () => {
    setFileError(null);
    importMutation.reset();
  };

  const deleteErrorMsg =
    deleteMutation.error instanceof ApiError
      ? `Delete failed (${deleteMutation.error.status}): ${deleteMutation.error.message}`
      : deleteMutation.error
        ? "Delete failed. Please try again."
        : null;

  const importButtonLabel = isValidating
    ? "Validating..."
    : importMutation.isPending
      ? "Importing..."
      : "Import Excel";

  return (
    <div className="space-y-5">
      {clientValidation && (
        <ImportReport
          result={clientValidation}
          onDismiss={() => setClientValidation(null)}
          notUploaded
        />
      )}

      {importReport && (
        <ImportReport
          result={importReport}
          onDismiss={() => importMutation.reset()}
        />
      )}

      {importErrorMsg && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{importErrorMsg}</span>
          <button
            onClick={dismissImportError}
            className="ml-4 font-semibold hover:text-rose-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Registered" value={`${totalVoters}`} />
        <StatCard label="Eligible" value="1,180" />
        <StatCard label="Voted" value={`${totalVotes}`} />
        <StatCard label="Turnout" value={`${turnoutPercent.toFixed(2)}%`} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <MagnifyingGlassCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or student ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 sm:w-48"
          >
            <option value="all">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 sm:w-44"
          >
            <option value="all">All voters</option>
            <option value="eligible">Eligible</option>
            <option value="ineligible">Not eligible</option>
            <option value="voted">Has voted</option>
            <option value="not-voted">Has not voted</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={downloadMutation.isPending}
            onClick={handleDownloadTemplate}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
          >
            <ArrowDownTrayIcon className="h-4 w-4 text-slate-500" />
            {downloadMutation.isPending ? "Downloading..." : "Download Template"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            disabled={importMutation.isPending || isValidating}
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
          >
            <ArrowUpTrayIcon className="h-4 w-4 text-slate-500" />
            {importButtonLabel}
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] sm:flex-initial"
          >
            <PlusCircleIcon className="h-4 w-4" />
            Add voter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div>Loading</div>
        ) : filteredVoters.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <UserCircleIcon className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              {voters.length === 0
                ? "No voters found"
                : "No voters match your filters"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {voters.length === 0
                ? "Try a different filter, import an Excel file, or add a voter manually."
                : "Try adjusting your search or filters."}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">Voter</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 font-semibold">Year</th>
                  <th className="px-5 py-3 font-semibold">Semester</th>
                  <th className="px-5 py-3 font-semibold">Voted</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVoters.map((v) => (
                  <tr
                    key={v.admission_id}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={v.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {v.name}
                          </p>
                          <p className="truncate font-mono text-xs text-slate-500">
                            {v.admission_id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {v.department}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {v.year ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {v.semester ?? "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      {v.has_voted ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                          Voted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                          Not voted
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteConfirm(v)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <EditVoterModal
          voter={editing}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}

      {voterToDelete && (
        <ConfirmDialog
          title="Delete voter?"
          message={`Are you sure you want to delete ${voterToDelete.name} (${voterToDelete.admission_id})? This action cannot be undone.`}
          confirmLabel="Delete voter"
          cancelLabel="Cancel"
          loadingLabel="Deleting..."
          variant="danger"
          isLoading={deleteMutation.isPending}
          error={deleteErrorMsg}
          onConfirm={confirmDelete}
          onCancel={closeDeleteConfirm}
        />
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}