import * as XLSX from "xlsx";
import { AuthedRequest } from "../../types/auth.types";
import { Response } from "express";
import { sendError } from "../../utils/errorHandling";
import {
  fetchVoterTemplate,
  createVoterRecord,
  fetchVoters,
  updateVoterRecord,
  purgeVotersAndCandidates,
  removeVoter,
  type VoterPayload,
} from "../../services/AdminServices/voter.service";

/* ----- CONFIG ----- */
const REQUIRED_COLUMNS = [
  "admission_id",
  "name",
  "password",
  "year",
  "semester",
  "rollnum",
  "gender",
  "role",
  "department",
] as const;

// consider storing this in database
const DEPARTMENTS = [
  "C", "Mech", "EP", "EC", "CEIT", "McE", "ChE",
  "Tex", "Mn", "PE", "Arch", "Tele", "FE",
] as const;

const VALID_ROLES = ["student", "teacher", "admin"] as const;
const VALID_GENDERS = ["male", "female"] as const;

const MIN_PASSWORD_LENGTH = 8;
const MAX_ROW_ERRORS = 100;

/* ----- TYPES ----- */
interface RowError {
  row: number;
  message: string;
}

interface ImportReport {
  added: number;
  /** Reserved: current import path only inserts new rows. */
  updated: number;
  skipped: number;
  errors: RowError[];
}

/* ----- HELPERS ----- */

function normalizeRow(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k.trim().toLowerCase()] = String(v ?? "").trim();
  }
  return out;
}

function validateFields(r: {
  admission_id?: string;
  name?: string;
  password?: string;
  department?: string;
  role?: string;
  year?: string | null;
  semester?: string | null;
  rollnum?: string | null;
}): string[] {
  const errs: string[] = [];

  if (!r.admission_id) errs.push("missing admission_id");

  if (!r.name) errs.push("missing name");

  if (!r.department) errs.push("missing department");
  else if (!(DEPARTMENTS as readonly string[]).includes(r.department))
    errs.push(`invalid department "${r.department}"`);

  if (!r.password) errs.push("missing password");
  else if (r.password.length < MIN_PASSWORD_LENGTH)
    errs.push(`password must be at least ${MIN_PASSWORD_LENGTH} characters`);

  if (!r.role) errs.push("missing role");
  else if (!(VALID_ROLES as readonly string[]).includes(r.role))
    errs.push(`invalid role "${r.role}"`);

  if (r.role == "student") {
    if (!r.year) errs.push("missing year");

    if (!r.semester) errs.push("missing semester");

    if (!r.rollnum) errs.push("missing semester");
  }

  return errs;
}

// ─── Types (additions) ───────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────
type VoterUpdateBody = Omit<VoterPayload, "password">;

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

// ─── Validators ───────────────────────────────────────────────────────

function parseRequiredString(
  value: unknown,
  field: string,
): ParseResult<string> {
  if (typeof value !== "string" || value.trim() === "") {
    return { ok: false, message: `${field} is required.` };
  }
  return { ok: true, value: value.trim() };
}

function parseAcademicField(
  value: unknown,
  field: "year" | "semester" | "rollnum",
  required: boolean,
): ParseResult<string | null> {
  if (value === undefined || value === null || value === "") {
    if (required) {
      return { ok: false, message: `${field} is required for students.` };
    }
    return { ok: true, value: null };
  }
  if (typeof value !== "string") {
    return { ok: false, message: `${field} must be a string or null.` };
  }
  return { ok: true, value: value.trim() || null };
}

/** Shared by create and update — everything except the password. */
function parseVoterCoreFields(body: unknown): ParseResult<VoterUpdateBody> {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Request body is required." };
  }
  const b = body as Record<string, unknown>;

  const name = parseRequiredString(b.name, "name");
  if (!name.ok) return name;

  const admission_id = parseRequiredString(b.admission_id, "admission_id");
  if (!admission_id.ok) return admission_id;

  if (typeof b.department !== "string" || !b.department) {
    return { ok: false, message: "department is required." };
  }
  if (!(DEPARTMENTS as readonly string[]).includes(b.department)) {
    return { ok: false, message: `invalid department "${b.department}".` };
  }

  if (typeof b.role !== "string" || !b.role) {
    return { ok: false, message: "role is required." };
  }
  if (!(VALID_ROLES as readonly string[]).includes(b.role)) {
    return { ok: false, message: `invalid role "${b.role}".` };
  }

  if (typeof b.gender !== "string" || !b.gender) {
    return { ok: false, message: "gender is required." };
  }
  if (!(VALID_GENDERS as readonly string[]).includes(b.gender)) {
    return { ok: false, message: `invalid gender "${b.gender}".` };
  }

  const isStudent = b.role === "student";

  const year = parseAcademicField(b.year, "year", isStudent);
  if (!year.ok) return year;

  const semester = parseAcademicField(b.semester, "semester", isStudent);
  if (!semester.ok) return semester;

  const rollnum = parseAcademicField(b.rollnum, "rollnum", isStudent);
  if (!rollnum.ok) return rollnum;

  return {
    ok: true,
    value: {
      name: name.value,
      admission_id: admission_id.value,
      department: b.department,
      year: year.value,
      semester: semester.value,
      rollnum: rollnum.value,
      gender: b.gender,
      role: b.role,
    },
  };
}

function parseVoterCreateBody(body: unknown): ParseResult<VoterPayload> {
  const core = parseVoterCoreFields(body);
  if (!core.ok) return core;

  const b = body as Record<string, unknown>;
  const password = parseRequiredString(b.password, "password");
  if (!password.ok) return password;

  if (password.value.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: `password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }

  return { ok: true, value: { ...core.value, password: password.value } };
}

/* ----- HANDLERS ----- */
async function downloadVoterTemplateHandler(_req: AuthedRequest, res: Response) {
  try {
    const blob = await fetchVoterTemplate();
    const buffer = Buffer.from(await blob.arrayBuffer());

    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="voter-template.xlsx"',
      "Content-Length": buffer.length.toString(),
    });

    return res.status(200).send(buffer);
  } catch (err: any) {
    return sendError(res, err, "downloadVoterTemplateHandler");
  }
}

async function importVotersHandler(req: AuthedRequest, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    // 1. Parse workbook ─────────────────────────────────────────────────
    let rows: Record<string, unknown>[];
    try {
      const wb = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = wb.SheetNames[0];
      if (!sheetName) throw new Error("no sheet");

      rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        wb.Sheets[sheetName],
        { defval: "", raw: false },
      );
    } catch {
      return res
        .status(400)
        .json({ message: "Could not parse the uploaded file." });
    }

    if (rows.length === 0) {
      return res.status(400).json({ message: "The uploaded file is empty." });
    }

    // 2. Header validation ──────────────────────────────────────────────
    const headers = Object.keys(rows[0]).map((h) => h.trim().toLowerCase());
    const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
    if (missing.length > 0) {
      return res.status(400).json({
        message: `Invalid format. Missing required columns: ${missing.join(", ")}`,
      });
    }

    // 3. Per-row processing ─────────────────────────────────────────────
    const report: ImportReport = {
      added: 0,
      updated: 0,
      skipped: 0,
      errors: [],
    };

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2; // row 1 is the header
      const row = normalizeRow(rows[i]);

      const rowErrors = validateFields(row);
      if (rowErrors.length > 0) {
        report.skipped++;
        if (report.errors.length < MAX_ROW_ERRORS) {
          report.errors.push({ row: rowNum, message: rowErrors.join("; ") });
        }
        continue;
      }

      const payload: VoterPayload = {
        admission_id: row.admission_id,
        name: row.name,
        password: row.password,
        department: row.department,
        year: row.year || null,
        semester: row.semester || null,
        rollnum: row.rollnum || null,
        gender: row.gender,
        role: row.role,
      };

      try {
        await createVoterRecord(payload);
        report.added++;
      } catch (err) {
        report.skipped++;
        if (report.errors.length < MAX_ROW_ERRORS) {
          const message = err instanceof Error ? err.message : "insert failed";
          report.errors.push({ row: rowNum, message });
        }
      }
    }

    return res.status(200).json(report);
  } catch (error: any) {
    return sendError(res, error, "importVotersHandler");
  }
}

async function listVotersHandler(_req: AuthedRequest, res: Response) {
  try {
    const data = await fetchVoters();
    return res.status(200).json({ data });
  } catch (error: any) {
    return sendError(res, error, "listVotersHandler");
  }
}

async function createVoterHandler(req: AuthedRequest, res: Response) {
  try {
    const parsed = parseVoterCreateBody(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ message: parsed.message });
    }

    await createVoterRecord(parsed.value);
    return res.status(201).json({ message: "Voter created successfully." });
  } catch (error: any) {
    return sendError(res, error, "createVoterHandler");
  }
}

/* ----- THERE MUST BE A BETTER WAY TO DO THIS ----- */
async function updateVoterHandler(req: AuthedRequest, res: Response) {
  try {
    const voter_id = req.params.id as string;
    if (!voter_id) {
      return res.status(400).json({ message: "Missing voter id." });
    }

    const parsed = parseVoterCoreFields(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ message: parsed.message });
    }

    await updateVoterRecord(voter_id, parsed.value);
    return res.status(200).json({ message: "Voter updated successfully." });
  } catch (error: any) {
    return sendError(res, error, "updateVoterHandler");
  }
}

async function deleteAllVotersHandler(_req: AuthedRequest, res: Response) {
  try {
    await purgeVotersAndCandidates();
    return res.status(200).json({ message: "All voters and candidates deleted." });
  } catch (error: any) {
    return sendError(res, error, "deleteAllVotersHandler");
  }
}

async function deleteVoterHandler(req: AuthedRequest, res: Response) {
  try {
    const voter_id = req.params.id as string;
    if (!voter_id) {
      return res.status(400).json({ message: "Missing voter id." });
    }

    await removeVoter(voter_id);
    return res.status(200).json({ message: "Voter deleted successfully." });
  } catch (error: any) {
    return sendError(res, error, "deleteVoterHandler");
  }
}

export {
  downloadVoterTemplateHandler,
  importVotersHandler,
  listVotersHandler,
  createVoterHandler,
  updateVoterHandler,
  deleteAllVotersHandler,
  deleteVoterHandler,
};