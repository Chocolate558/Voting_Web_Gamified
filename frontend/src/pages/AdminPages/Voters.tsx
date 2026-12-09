import {
  ArrowPathIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  MagnifyingGlassCircleIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
  UserCircleIcon,
  XCircleIcon,
} from "@heroicons/react/16/solid";
import Avatar from "../../components/AdminComponents/Avatar";
import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { useCandidates } from "../../store/CandidateStore";
import type { Candidate } from "../../types";
import { DEPARTMENTS, formatNumber } from "../../lib/utils";

type NewCandidatePayload = Parameters<
  ReturnType<typeof useCandidates>["addCandidate"]
>[0];

interface SampleVoter {
  id: string;
  name: string;
  studentId: string;
  department: string;
  batch: string;
  canVote: boolean;
  hasVoted: boolean;
  photoUrl?: string;
}

const SAMPLE_VOTERS: SampleVoter[] = [
  {
    id: "1",
    name: "Aung Kyaw",
    studentId: "STU-2024-001",
    department: "Computer Science",
    batch: "2024",
    canVote: true,
    hasVoted: true,
  },
  {
    id: "2",
    name: "Su Myat",
    studentId: "STU-2024-014",
    department: "Electronics",
    batch: "2024",
    canVote: true,
    hasVoted: false,
  },
  {
    id: "3",
    name: "Kyaw Zin",
    studentId: "STU-2023-089",
    department: "Mechanical",
    batch: "2023",
    canVote: false,
    hasVoted: false,
  },
];

export default function Voters() {
  const { addCandidate } = useCandidates();

  const [importError, setImportError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [importing, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const voters = SAMPLE_VOTERS;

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
        const rows =
          XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

        if (rows.length === 0) {
          setImportError("The uploaded Excel file is empty.");
          return;
        }

        const requiredColumns = ["name", "department", "batch"];
        const fileColumns = Object.keys(rows[0]).map((k) =>
          k.trim().toLowerCase(),
        );
        const missingColumns = requiredColumns.filter(
          (col) => !fileColumns.includes(col),
        );

        if (missingColumns.length > 0) {
          setImportError(
            `Invalid format. Missing required columns: ${missingColumns.join(", ")}`,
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
              `Row ${i + 2} is missing required values (name, department, or batch).`,
            );
            return;
          }

          if (!DEPARTMENTS.includes(department)) {
            setImportError(
              `Row ${i + 2} has an invalid department "${department}". Allowed: ${DEPARTMENTS.join(", ")}`,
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
        setImportError(
          "Failed to parse file. Ensure it is a valid Excel file.",
        );
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Optional Alert / Report Banners (Design Preview) */}
      {/* <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        <span>Sample error message banner preview.</span>
        <button type="button" className="ml-4 font-semibold hover:text-rose-900">
          Dismiss
        </button>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Import finished</span>
          <button type="button" className="font-semibold hover:text-emerald-900">
            Dismiss
          </button>
        </div>
        <p className="mt-1 text-xs">12 added · 3 updated · 1 row(s) skipped</p>
        <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-xs">
          <li>Row 5: Sample validation note.</li>
        </ul>
      </div> */}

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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Registered" value="1,240" />
        <StatCard label="Eligible" value="1,180" />
        <StatCard label="Voted" value="890" />
        <StatCard label="Turnout" value="75.4%" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <MagnifyingGlassCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or student ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 sm:w-48">
            <option value="all">All departments</option>
          </select>
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 sm:w-44">
            <option value="all">All voters</option>
            <option value="eligible">Eligible</option>
            <option value="ineligible">Not eligible</option>
            <option value="voted">Has voted</option>
            <option value="not-voted">Has not voted</option>
          </select>
        </div>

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
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
          >
            <ArrowUpTrayIcon className="h-4 w-4 text-slate-500" />
            {importing ? "Importing..." : "Import Excel"}
          </button>

          <button
            onClick={openAdd}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] sm:flex-initial"
          >
            <PlusCircleIcon className="h-4 w-4" />
            Add voter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {voters.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <UserCircleIcon className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              No voters found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try a different filter, import an Excel file, or add a voter
              manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">Voter</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 font-semibold">Batch</th>
                  <th className="px-5 py-3 font-semibold">Eligibility</th>
                  <th className="px-5 py-3 font-semibold">Voted</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {voters.map((v) => (
                  <tr key={v.id} className="transition hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={v.name} photoUrl={v.photoUrl} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {v.name}
                          </p>
                          <p className="truncate font-mono text-xs text-slate-500">
                            {v.studentId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {v.department}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {v.batch}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          v.canVote
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {v.canVote ? (
                          <CheckCircleIcon className="h-3 w-3" />
                        ) : (
                          <XCircleIcon className="h-3 w-3" />
                        )}
                        {v.canVote ? "Eligible" : "Not eligible"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      {v.hasVoted ? (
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
                          disabled={!v.hasVoted}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                          title="Reset vote"
                        >
                          <ArrowPathIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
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
