import { useEffect, useState } from "react";
import { ExclamationTriangleIcon } from "@heroicons/react/16/solid";

interface ConfirmProps {
  title?: string;
  message: string;
  confirmPharse?: string;
  confirmLabel?: string;
  handleAction: () => void;
  closeModal: () => void;
}

export default function ConfirmDialog({
  title = "Pause Voting Session?",
  message,
  confirmPharse,
  confirmLabel = "Pause Voting",
  handleAction,
  closeModal,
}: ConfirmProps) {
  const [isShaking, setIsShaking] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const normalizedPhrase = (confirmPharse ?? "").trim().toUpperCase();
  const isConfirmed =
    normalizedPhrase.length > 0 &&
    confirmText.trim().toUpperCase() === normalizedPhrase;

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleClose = () => {
    setConfirmText("");
    setIsShaking(false);
    closeModal();
  };

  // handleAction: () => void | Promise<void>;

  const handleSubmit = async () => {
    if (!isConfirmed) { triggerShake(); return; }

    setIsLoading(true);
    try {
      await handleAction();   // ← await the mutation
      handleClose();          // ← only close on success
    } catch (err) {
      console.error("Toggle voting failed:", err);
      // optionally show an error message; keep the dialog open
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={triggerShake}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-description"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={() => setIsShaking(false)}
        className={`w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-2xl ${
          isShaking ? "animate-modal-shake" : ""
        }`}
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
          <ExclamationTriangleIcon className="h-6 w-6" />
        </div>

        <div className="text-center">
          <h2
            id="confirm-modal-title"
            className="text-lg font-semibold tracking-tight text-white"
          >
            {title}
          </h2>

          <p
            id="confirm-modal-description"
            className="mt-2 text-sm leading-relaxed text-slate-400"
          >
            {message}{" "}
            {
              confirmPharse && 
              <span>
                Type{" "}
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs font-semibold text-amber-300 ring-1 ring-slate-700">
                  {confirmPharse}
                </span>{" "}
                below to confirm.
              </span>
            }
          </p>
        </div>

        {
          confirmPharse && 
          <div className="mt-5 text-left">
            <label
              htmlFor="confirm-dialog-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Confirmation phrase
            </label>
            <input
              id="confirm-dialog-input"
              type="text"
              autoFocus
              autoComplete="off"
              placeholder={confirmPharse}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25"
            />
          </div>
        }

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            aria-disabled={!isConfirmed}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              isConfirmed
                ? "cursor-pointer bg-amber-500 text-slate-950 hover:bg-amber-400"
                : "cursor-not-allowed bg-slate-800 text-slate-500"
            }`}
          >
            {isLoading ? "Loading..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
