// src/components/CandidateFormModal.tsx
import { useEffect, useState } from "react";
// import { X } from "lucide-react";
import { XCircleIcon } from "@heroicons/react/16/solid";
import type { Candidate, CandidateFormData, CandidateStatus } from "../../types";
import { DEPARTMENTS } from "../../lib/utils";

interface Props {
  open: boolean;
  initial?: Candidate | null;
  onClose: () => void;
  onSubmit: (data: CandidateFormData) => void;
}

const empty: CandidateFormData = {
  name: "",
  department: DEPARTMENTS[0],
  batch: "2024-28",
  tagline: "",
  photoUrl: "",
  status: "active",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600";

export default function CandidateFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<CandidateFormData>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (initial) {
      const { id: _id, votes: _v, createdAt: _c, ...rest } = initial;
      setForm(rest);
    } else {
      setForm(empty);
    }
    setErrors({});
  }, [open, initial]);

  if (!open) return null;

  const set = <K extends keyof CandidateFormData>(
    key: K,
    value: CandidateFormData[K]
  ) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.department.trim()) next.department = "Department is required";
    if (!form.batch.trim()) next.batch = "Batch is required";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      ...form,
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      photoUrl: form.photoUrl.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {initial ? "Edit candidate" : "Add new candidate"}
            </h2>
            <p className="text-xs text-slate-500">
              {initial
                ? "Update the contestant details below."
                : "Fill in the details to register a fresher."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <XCircleIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          <div>
            <label className={labelClass} htmlFor="name">
              Full name *
            </label>
            <input
              id="name"
              className={inputClass}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Aarav Sharma"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="department">
                Department *
              </label>
              <select
                id="department"
                className={inputClass}
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="batch">
                Batch *
              </label>
              <input
                id="batch"
                className={inputClass}
                value={form.batch}
                onChange={(e) => set("batch", e.target.value)}
                placeholder="2024-28"
              />
              {errors.batch && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.batch}</p>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="tagline">
              Tagline
            </label>
            <input
              id="tagline"
              className={inputClass}
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              placeholder="A short line shown on the voting page"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="photoUrl">
              Photo URL
            </label>
            <input
              id="photoUrl"
              className={inputClass}
              value={form.photoUrl}
              onChange={(e) => set("photoUrl", e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
            <p className="mt-1 text-xs text-slate-400">
              Leave empty to use an auto-generated initials avatar.
            </p>
          </div>

          <div>
            <span className={labelClass}>Voting status</span>
            <div className="flex gap-2">
              {(["active", "paused"] as CandidateStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => set("status", s)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold capitalize transition ${
                    form.status === s
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99]"
            >
              {initial ? "Save changes" : "Add candidate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}