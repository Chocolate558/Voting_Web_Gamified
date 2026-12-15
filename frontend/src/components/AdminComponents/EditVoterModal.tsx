import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/16/solid";
import type { Voter, VoterCreate, VoterUpload } from "../../api/adminApi";
import { ApiError } from "../../api/apiClient";
import { useCreateVoter, useUpdateVoter } from "../../lib/queries/admin.queries";

// Keep in sync with the server's DEPARTMENTS constant.
export const DEPARTMENTS = [
  "C", "Mech", "EP", "EC", "CEIT", "McE", "ChE",
  "Tex", "Mn", "PE", "Arch", "Tele", "FE",
] as const;

const ROLES = ["student", "teacher"] as const;
const GENDERS = ["male", "female"] as const;
const MIN_PASSWORD_LENGTH = 8;

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-2xs outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:bg-slate-50 disabled:text-slate-500";

interface VoterFormState {
  admission_id: string;
  name: string;
  password: string; // only ever populated in create mode
  department: string;
  year: string;
  semester: string;
  rollnum: string;
  gender: string;
  role: string;
}

function toFormState(v: Voter | null): VoterFormState {
  return {
    admission_id: v?.admission_id ?? "",
    name: v?.name ?? "",
    password: "",
    department: v?.department ?? "",
    year: v?.year ?? "",
    semester: v?.semester ?? "",
    rollnum: v?.rollnum ?? "",
    gender: v?.gender ?? "",
    role: v?.role ?? "",
  };
}

interface Props {
  /** null ⇒ create mode */
  voter: Voter | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditVoterModal({ voter, onClose, onSaved }: Props) {
  const isEdit = voter !== null;

  const createMutation = useCreateVoter();
  const updateMutation = useUpdateVoter();
  const activeMutation = isEdit ? updateMutation : createMutation;
  const saving = activeMutation.isPending;

  const [form, setForm] = useState<VoterFormState>(() => toFormState(voter));
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const set = <K extends keyof VoterFormState>(k: K, v: VoterFormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!form.admission_id.trim()) {
      setValidationError("Admission ID is required.");
      return;
    }
    if (!form.name.trim()) {
      setValidationError("Name is required.");
      return;
    }
    if (!form.department) {
      setValidationError("Department is required.");
      return;
    }
    if (!form.role) {
      setValidationError("Role is required.");
      return;
    }
    if (!form.gender) {
      setValidationError("Gender is required.");
      return;
    }

    // Password rules only apply in create mode.
    if (!isEdit) {
      if (!form.password) {
        setValidationError("Password is required.");
        return;
      }
      if (form.password.length < MIN_PASSWORD_LENGTH) {
        setValidationError(
          `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        );
        return;
      }
    }

    const shared = {
      admission_id: form.admission_id.trim(),
      name: form.name.trim(),
      department: form.department,
      year: String(form.year),
      semester: String(form.semester),
      rollnum: String(form.rollnum),
      gender: form.gender,
      role: form.role,
    };

    if (isEdit && voter) {
      const payload: VoterUpload = shared;
      updateMutation.mutate(
        { voterId: voter.voter_id, payload },
        { onSuccess: () => onSaved() },
      );
    } else {
      const payload: VoterCreate = { ...shared, password: form.password };
      createMutation.mutate(payload, { onSuccess: () => onSaved() });
    }
  };

  const mutationError = activeMutation.error;
  const displayError =
    validationError ??
    (mutationError instanceof ApiError
      ? `Save failed (${mutationError.status}): ${mutationError.message}`
      : mutationError instanceof Error
        ? mutationError.message
        : mutationError
          ? "Save failed. Please try again."
          : null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="voter-modal-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
          <div>
            <h2
              id="voter-modal-title"
              className="text-base font-bold text-slate-900"
            >
              {isEdit ? "Edit voter" : "Add new voter"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEdit
                ? `Updating record for ${voter.name} (${voter.admission_id}).`
                : "Enter voter identity, department details, and login credentials."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {/* Section 1: Basic Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Basic details
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field label="Admission ID" required>
                <input
                  type="text"
                  autoFocus
                  value={form.admission_id}
                  onChange={(e) => set("admission_id", e.target.value)}
                  placeholder="e.g. 2023CEIT001"
                  className={inputClassName}
                />
              </Field>

              <Field label="Full name" required>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Enter full name"
                  className={inputClassName}
                />
              </Field>

              <Field label="Role" required>
                <select
                  value={form.role}
                  onChange={(e) => set("role", e.target.value)}
                  className={inputClassName}
                >
                  <option value="">Select role</option>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Gender" required>
                <select
                  value={form.gender}
                  onChange={(e) => set("gender", e.target.value)}
                  className={inputClassName}
                >
                  <option value="">Select gender</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          {/* Section 2: Academic Info */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Academic placement
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field label="Department" required>
                <select
                  value={form.department}
                  onChange={(e) => set("department", e.target.value)}
                  className={inputClassName}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Roll number">
                <input
                  type="text"
                  value={form.rollnum}
                  onChange={(e) => set("rollnum", e.target.value)}
                  placeholder="e.g. 1"
                  className={inputClassName}
                />
              </Field>

              <Field label="Year">
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => set("year", e.target.value)}
                  placeholder="e.g. 3"
                  className={inputClassName}
                />
              </Field>

              <Field label="Semester">
                <input
                  type="text"
                  value={form.semester}
                  onChange={(e) => set("semester", e.target.value)}
                  placeholder="e.g. 1"
                  className={inputClassName}
                />
              </Field>
            </div>
          </div>

          {/* Section 3: Credentials (Create mode only) */}
          {!isEdit && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Account credentials
              </h3>
              <Field
                label="Password"
                required
                hint={`Must be at least ${MIN_PASSWORD_LENGTH} characters.`}
              >
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                  className={inputClassName}
                  autoComplete="new-password"
                />
              </Field>
            </div>
          )}

          {displayError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {displayError}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Save changes"
                  : "Create voter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-500">{hint}</span>}
    </label>
  );
}
