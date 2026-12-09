import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  ArrowUpTrayIcon,
  PauseCircleIcon,
  PencilIcon,
  PlayCircleIcon,
  PlusCircleIcon,
  MagnifyingGlassCircleIcon,
  TrashIcon,
  UserCircleIcon,
} from "@heroicons/react/16/solid";
import { useCandidates } from "../../store/CandidateStore";
import type { Candidate } from "../../types";
import Avatar from "../../components/AdminComponents/Avatar";
import CandidateFormModal from "../../components/AdminComponents/CandidateFormModal";
import ConfirmDialog from "../../components/AdminComponents/ConfirmDialog";
import { DEPARTMENTS, formatNumber } from "../../lib/utils";

type NewCandidatePayload = Parameters<
  ReturnType<typeof useCandidates>["addCandidate"]
>[0];

type CategoryFilter = "all" | "king" | "queen";

function getCategory(c: Candidate): "king" | "queen" | "other" {
  const raw = String(
    (c as Candidate & { role?: string; category?: string; gender?: string })
      .role ??
      (c as Candidate & { role?: string; category?: string; gender?: string })
        .category ??
      (c as Candidate & { role?: string; category?: string; gender?: string })
        .gender ??
      ""
  )
    .trim()
    .toLowerCase();

  if (raw === "king" || raw === "male" || raw === "mr") return "king";
  if (raw === "queen" || raw === "female" || raw === "ms") return "queen";
  return "other";
}

export default function Candidates() {
  const { state, addCandidate, updateCandidate, deleteCandidate, toggleStatus } =
    useCandidates();
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("all");
  const [categoryTab, setCategoryTab] = useState<CategoryFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Candidate | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const counts = useMemo(() => {
    const base = state.candidates
      .filter((c) => (dept === "all" ? true : c.department === dept))
      .filter((c) => {
        const q = query.trim().toLowerCase();
        return (
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.tagline.toLowerCase().includes(q)
        );
      });

    return {
      all: base.length,
      king: base.filter((c) => getCategory(c) === "king").length,
      queen: base.filter((c) => getCategory(c) === "queen").length,
    };
  }, [state.candidates, query, dept]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.candidates
      .filter((c) => {
        if (categoryTab === "king") return getCategory(c) === "king";
        if (categoryTab === "queen") return getCategory(c) === "queen";
        return true;
      })
      .filter((c) => (dept === "all" ? true : c.department === dept))
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.tagline.toLowerCase().includes(q)
      )
      .sort((a, b) => b.votes - a.votes);
  }, [state.candidates, query, dept, categoryTab]);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (c: Candidate) => {
    setEditing(c);
    setModalOpen(true);
  };

  const handleSubmit = (data: NewCandidatePayload) => {
    if (editing) {
      updateCandidate({ ...editing, ...data });
    } else {
      addCandidate(data);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

        if (rows.length === 0) {
          setImportError("The uploaded Excel file is empty.");
          return;
        }

        const requiredColumns = ["name", "department", "batch"];
        const fileColumns = Object.keys(rows[0]).map((k) =>
          k.trim().toLowerCase()
        );
        const missingColumns = requiredColumns.filter(
          (col) => !fileColumns.includes(col)
        );

        if (missingColumns.length > 0) {
          setImportError(
            `Invalid format. Missing required columns: ${missingColumns.join(", ")}`
          );
          return;
        }

        const validCandidates: NewCandidatePayload[] = [];

        for (let i = 0; i < rows.length; i++) {
          const normalizedRow: Record<string, string> = {};
          Object.entries(rows[i]).forEach(([key, val]) => {
            normalizedRow[key.trim().toLowerCase()] = String(val ?? "").trim();
          });

          const name = normalizedRow["name"];
          const department = normalizedRow["department"];
          const batch = normalizedRow["batch"];

          if (!name || !department || !batch) {
            setImportError(
              `Row ${i + 2} is missing required values (name, department, or batch).`
            );
            return;
          }

          if (!DEPARTMENTS.includes(department)) {
            setImportError(
              `Row ${i + 2} has an invalid department "${department}". Allowed: ${DEPARTMENTS.join(", ")}`
            );
            return;
          }

          const rawStatus = normalizedRow["status"]?.toLowerCase();
          const status = rawStatus === "paused" ? "paused" : "active";

          validCandidates.push({
            name,
            department,
            batch,
            tagline: normalizedRow["tagline"] || "",
            status,
            photoUrl: normalizedRow["photourl"] || "",
          } as NewCandidatePayload);
        }

        validCandidates.forEach((candidate) => addCandidate(candidate));
      } catch {
        setImportError("Failed to parse file. Ensure it is a valid Excel file.");
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="space-y-5">
      {importError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{importError}</span>
          <button
            onClick={() => setImportError(null)}
            className="ml-4 font-semibold hover:text-rose-900"
          >
            Dismiss
          </button>
        </div>
      )}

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

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] sm:flex-initial"
          >
            <ArrowUpTrayIcon className="h-4 w-4 text-slate-500" />
            Import Excel
          </button>

          <button
            onClick={openAdd}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] sm:flex-initial"
          >
            <PlusCircleIcon className="h-4 w-4" />
            Add candidate
          </button>
        </div>
      </div>

      {/* Category Toggle Above Table */}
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

      {/* Table Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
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
                  <th className="px-5 py-3 font-semibold">Batch</th>
                  <th className="px-5 py-3 text-right font-semibold">Votes</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} photoUrl={c.photoUrl} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {c.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {c.tagline || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {c.department}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{c.batch}</td>
                    <td className="px-5 py-3.5 text-right text-sm font-bold text-slate-900 tabular-nums">
                      {formatNumber(c.votes)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          c.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            c.status === "active" ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        {c.status === "active" ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleStatus(c.id)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          title={c.status === "active" ? "Pause voting" : "Activate"}
                        >
                          {c.status === "active" ? (
                            <PauseCircleIcon className="h-4 w-4" />
                          ) : (
                            <PlayCircleIcon className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => openEdit(c)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setPendingDelete(c)}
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

      <CandidateFormModal
        open={modalOpen}
        initial={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      {pendingDelete && (
        <ConfirmDialog
          title="Delete candidate?"
          message={`"${pendingDelete?.name}" and their votes will be permanently removed.`}
          confirmLabel="Delete"
          closeModal={() => setPendingDelete(null)}
          handleAction={() => {
            if (pendingDelete) deleteCandidate(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}