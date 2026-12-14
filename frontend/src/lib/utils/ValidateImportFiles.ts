import * as XLSX from "xlsx";
import type { VoterImportRowError } from "../../api/adminApi";
import { DEPARTMENTS } from "../utils";

export interface VoterFileValidation {
  /** Every problem found across every row. Empty means clean. */
  errors: VoterImportRowError[];
  /** Number of data rows scanned (header excluded). */
  totalRows: number;
}

const REQUIRED_COLUMNS = [
  "name",
  "admission_id",
  "department",
  "gender",
] as const;

const KNOWN_GENDERS = new Set(["M", "F", "MALE", "FEMALE", "OTHER"]);

const normalizeHeader = (s: unknown) =>
  String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

const normalizeValue = (v: unknown) => String(v ?? "").trim();

/**
 * Parses the uploaded workbook in the browser and validates every row.
 * Nothing is sent over the network — callers are expected to only upload
 * when `errors.length === 0`.
 */
export async function validateVoterFile(
  file: File
): Promise<VoterFileValidation> {
  let workbook: XLSX.WorkBook;
  try {
    const buf = await file.arrayBuffer();
    workbook = XLSX.read(buf, { type: "array" });
  } catch {
    return {
      errors: [
        {
          row: 0,
          message:
            "Could not read the file. Make sure it is a valid .xlsx, .xls, or .csv file.",
        },
      ],
      totalRows: 0,
    };
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return {
      errors: [{ row: 0, message: "The file contains no sheets." }],
      totalRows: 0,
    };
  }

  // `raw: false` converts cell values to their formatted strings.
  // `defval: ""` keeps empty cells as empty strings instead of undefined.
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    workbook.Sheets[sheetName],
    { defval: "", raw: false }
  );

  // Normalize headers (trim, lowercase, spaces → underscores) so "Student ID",
  // "student id", and "student_id" all map to the same key.
  const rows = rawRows
    .map((r) => {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(r)) {
        out[normalizeHeader(k)] = normalizeValue(v);
      }
      return out;
    })
    // Drop rows that are completely empty (stray formatting artefacts).
    .filter((r) => Object.values(r).some((v) => v !== ""));

  if (rows.length === 0) {
    return {
      errors: [{ row: 0, message: "The sheet has no data rows." }],
      totalRows: 0,
    };
  }

  // Verify the header row contains the required columns.
  const presentHeaders = new Set(Object.keys(rows[0]));
  const missingColumns = REQUIRED_COLUMNS.filter(
    (c) => !presentHeaders.has(c)
  );
  if (missingColumns.length > 0) {
    return {
      errors: [
        {
          row: 1,
          message: `Header row is missing required column(s): ${missingColumns.join(
            ", "
          )}.`,
        },
      ],
      totalRows: rows.length,
    };
  }

  const errors: VoterImportRowError[] = [];
  const seenAdmissionIds = new Map<string, number>(); // admission_id → first Excel row
  const deptSet = new Set(DEPARTMENTS);

  rows.forEach((r, i) => {
    const excelRow = i + 2; // row 1 is the header

    const name = r["name"];
    const admissionId = r["admission_id"];
    const department = r["department"];
    const gender = r["gender"];

    if (!name) {
      errors.push({
        row: excelRow,
        field: "name",
        message: "Name is required.",
      });
    }

    if (!admissionId) {
      errors.push({
        row: excelRow,
        field: "admission_id",
        message: "Admission ID is required.",
      });
    } else if (seenAdmissionIds.has(admissionId)) {
      errors.push({
        row: excelRow,
        field: "admission_id",
        message: `Duplicate admission ID "${admissionId}" (also appears on row ${seenAdmissionIds.get(
          admissionId
        )}).`,
      });
    } else {
      seenAdmissionIds.set(admissionId, excelRow);
    }

    if (!department) {
      errors.push({
        row: excelRow,
        field: "department",
        message: "Department is required.",
      });
    } else if (!deptSet.has(department)) {
      errors.push({
        row: excelRow,
        field: "department",
        message: `Unknown department "${department}". Expected one of: ${DEPARTMENTS.join(
          ", "
        )}.`,
      });
    }

    if (!gender) {
      errors.push({
        row: excelRow,
        field: "gender",
        message: "Gender is required.",
      });
    } else if (!KNOWN_GENDERS.has(gender.toUpperCase())) {
      errors.push({
        row: excelRow,
        field: "gender",
        message: `Invalid gender "${gender}". Expected M or F.`,
      });
    }
  });

  return { errors, totalRows: rows.length };
}