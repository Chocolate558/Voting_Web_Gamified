import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { PhotoIcon, TrashIcon, XMarkIcon } from "@heroicons/react/16/solid";
import type { Candidate } from "../../api/adminApi";
import { useUpdateCandidate } from "../../lib/queries/admin.queries";
import { DEPARTMENTS } from "../../lib/utils";
import Avatar from "./Avatar";

interface EditCandidateModalProps {
  candidate: Candidate & { photo_url?: string | null };
  onClose: () => void;
  onSaved: () => void;
}

export default function EditCandidateModal({
  candidate,
  onClose,
  onSaved,
}: EditCandidateModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const updateMutation = useUpdateCandidate();

  const [name, setName] = useState<string>(candidate.voters.name ?? "");
  const [admissionId, setAdmissionId] = useState<string>(
    candidate.voters.admission_id ?? ""
  );
  const [department, setDepartment] = useState<string>(
    candidate.voters.department ?? ""
  );
  const [description, setDescription] = useState<string>(
    candidate.description ?? ""
  );

  // Photo state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>(
    candidate.photo_url ?? ""
  );
  const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setName(candidate.voters.name ?? "");
    setAdmissionId(candidate.voters.admission_id ?? "");
    setDepartment(candidate.voters.department ?? "");
    setDescription(candidate.description ?? "");
    setPhotoFile(null);
    setPhotoPreview(candidate.photo_url ?? "");
    setRemoveExistingPhoto(false);
    setValidationError(null);
    updateMutation.reset();
  }, [candidate]);

  // Revoke object URL on unmount / change to prevent memory leaks
  useEffect(() => {
    return () => {
      if (photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setValidationError("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setValidationError("Image size must be 5MB or less.");
      return;
    }

    setValidationError(null);
    setPhotoFile(file);
    setRemoveExistingPhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");
    setRemoveExistingPhoto(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedAdmissionId = admissionId.trim();

    if (!trimmedName) {
      setValidationError("Candidate name is required.");
      return;
    }
    if (!trimmedAdmissionId) {
      setValidationError("Admission ID is required.");
      return;
    }
    setValidationError(null);

    const payload: {
      name: string;
      admission_id: string;
      department: string;
      description: string;
      photo_url?: string | null;
    } = {
      name: trimmedName,
      admission_id: trimmedAdmissionId,
      department,
      description: description.trim(),
    };

    // Only clear the photo when nothing new is being uploaded — otherwise
    // the fresh upload would be wiped by an explicit null.
    if (removeExistingPhoto && !photoFile) {
      payload.photo_url = null;
    }

    updateMutation.mutate(
      {
        candidateId: candidate.candidate_id,
        payload,
        photoFile,
      },
      { onSuccess: () => onSaved() }
    );
  };

  const isSaving = updateMutation.isPending;
  const displayError =
    validationError ??
    (updateMutation.error instanceof Error
      ? updateMutation.error.message
      : updateMutation.error
        ? "Failed to update candidate."
        : null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Edit candidate
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Update profile details, category, and photo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label="Close modal"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {displayError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {displayError}
            </div>
          )}

          {/* Photo Upload & Preview */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Candidate Photo
            </label>
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
              <Avatar
                name={candidate.voters.name}
                photoUrl={photoPreview}
                size="lg"
              />

              <div className="flex flex-1 flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <PhotoIcon className="h-4 w-4 text-indigo-600" />
                  {photoPreview ? "Change photo" : "Upload photo"}
                </button>

                {photoPreview && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}

                <p className="w-full text-[11px] text-slate-500">
                  PNG, JPG, or WebP up to 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Name & Admission ID */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-candidate-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Full Name
              </label>
              <input
                id="edit-candidate-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Candidate name"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="edit-candidate-admission-id"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Admission ID
              </label>
              <input
                id="edit-candidate-admission-id"
                type="text"
                value={admissionId}
                onChange={(e) => setAdmissionId(e.target.value)}
                placeholder="e.g. ADM-2026-001"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          {/* Department */}
          <div>
            <label
              htmlFor="edit-candidate-dept"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Department
            </label>
            <select
              id="edit-candidate-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="edit-candidate-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Description / Manifesto
            </label>
            <textarea
              id="edit-candidate-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter candidate description..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}