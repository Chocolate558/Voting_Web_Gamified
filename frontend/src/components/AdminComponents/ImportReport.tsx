import type { VoterImportResult } from "../../api/adminApi";

interface ImportReportProps {
  result: VoterImportResult;
  onDismiss: () => void;
  /**
   * When true, the report represents client-side validation that blocked the
   * upload — no rows were sent to the server, so added/updated/skipped are
   * meaningless and are hidden.
   */
  notUploaded?: boolean;
}

export default function ImportReport({
  result,
  onDismiss,
  notUploaded = false,
}: ImportReportProps) {
  const hasErrors = result.errors.length > 0;

  // Group errors by row so multiple problems on one row appear together.
  const byRow = result.errors.reduce<
    Record<number, VoterImportResult["errors"]>
  >((acc, e) => {
    (acc[e.row] ??= []).push(e);
    return acc;
  }, {});
  const rows = Object.keys(byRow)
    .map(Number)
    .sort((a, b) => a - b);

  const title = notUploaded
    ? `Import blocked — ${
        result.errors.length
      } issue${result.errors.length === 1 ? "" : "s"} found`
    : hasErrors
      ? "Import finished with issues"
      : "Import finished";

  const containerClass = notUploaded
    ? "border-rose-200 bg-rose-50 text-rose-900"
    : hasErrors
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-emerald-200 bg-emerald-50 text-emerald-900";

  return (
    <div className={`overflow-hidden rounded-xl border ${containerClass}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm font-semibold">{title}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="text-sm font-semibold hover:underline"
        >
          Dismiss
        </button>
      </div>

      {notUploaded ? (
        <p className="px-4 pb-3 text-xs">
          {result.skipped} row{result.skipped === 1 ? "" : "s"} checked. Nothing
          was uploaded — fix the issues below and re-upload the file.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 px-4 pb-3 text-xs">
          <Chip label="Added" value={result.added} tone="emerald" />
          <Chip label="Updated" value={result.updated} tone="indigo" />
          <Chip label="Skipped" value={result.skipped} tone="amber" />
          <Chip label="Errors" value={result.errors.length} tone="rose" />
        </div>
      )}

      {hasErrors && (
        <div className="border-t border-slate-900/10 bg-white/60 px-4 py-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Rows that need attention
          </p>
          <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-slate-700">
                <tr>
                  <th className="w-16 px-3 py-2 font-semibold">Row</th>
                  <th className="w-32 px-3 py-2 font-semibold">Column</th>
                  <th className="px-3 py-2 font-semibold">Problem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) =>
                  byRow[row].map((err, i) => (
                    <tr key={`${row}-${i}`} className="text-slate-700">
                      <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                        {i === 0 ? row : ""}
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-600">
                        {err.field ?? "—"}
                      </td>
                      <td className="px-3 py-2">{err.message}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "indigo" | "amber" | "rose";
}) {
  const map = {
    emerald: "bg-emerald-100 text-emerald-800",
    indigo: "bg-indigo-100 text-indigo-800",
    amber: "bg-amber-100 text-amber-800",
    rose: "bg-rose-100 text-rose-800",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 font-semibold ${map[tone]}`}>
      {label}: {value}
    </span>
  );
}