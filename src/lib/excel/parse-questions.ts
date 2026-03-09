import * as XLSX from "xlsx";

export type ParsedQuestionRow = {
  unit: string;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  explanation?: string;
};

export type ParseIssue = {
  row: number;
  message: string;
  raw: Record<string, unknown>;
};

const REQUIRED_HEADERS = [
  "unit",
  "difficulty",
  "question",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "correct_option",
  "explanation",
];

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

export function parseQuestionsFromWorkbook(
  workbook: XLSX.WorkBook,
  unitNames: Set<string>
) {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
    defval: "",
  });

  const issues: ParseIssue[] = [];
  const parsed: ParsedQuestionRow[] = [];

  // START FIX: Row limit
  if (rows.length > 200) {
    return {
      rows: [],
      issues: [
        {
          row: 0,
          message: "File too large. Maximum 200 questions allowed per upload.",
          raw: {},
        },
      ],
    };
  }
  // END FIX

  const headerKeys = Object.keys(rows[0] ?? {}).map(normalizeHeader);
  const missingHeaders = REQUIRED_HEADERS.filter(
    (header) => !headerKeys.includes(header)
  );
  if (missingHeaders.length) {
    return {
      rows: [],
      issues: [
        {
          row: 1,
          message: `Missing headers: ${missingHeaders.join(", ")}`,
          raw: {},
        },
      ],
    };
  }

  rows.forEach((row, index) => {
    const raw: Record<string, string> = {};
    Object.entries(row).forEach(([key, value]) => {
      raw[normalizeHeader(key)] = String(value).trim();
    });

    const unit = raw.unit ?? "";
    const difficulty = raw.difficulty as ParsedQuestionRow["difficulty"];
    const question = raw.question ?? "";
    const optionA = raw.option_a ?? "";
    const optionB = raw.option_b ?? "";
    const optionC = raw.option_c ?? "";
    const optionD = raw.option_d ?? "";
    const correctOption = (raw.correct_option ?? "").toUpperCase() as
      | "A"
      | "B"
      | "C"
      | "D";
    const explanation = raw.explanation ?? "";

    const rowNumber = index + 2;
    const rowIssues: string[] = [];

    if (!unit) rowIssues.push("Unit is required");
    if (unit && !unitNames.has(unit)) rowIssues.push("Unit does not exist");
    if (!difficulty || !["Easy", "Medium", "Hard"].includes(difficulty)) {
      rowIssues.push("Difficulty must be Easy, Medium, or Hard");
    }
    if (!question) rowIssues.push("Question text is required");
    if (!optionA || !optionB || !optionC || !optionD) {
      rowIssues.push("All four options are required");
    }
    if (!["A", "B", "C", "D"].includes(correctOption)) {
      rowIssues.push("Correct option must be A, B, C, or D");
    }

    if (rowIssues.length) {
      issues.push({
        row: rowNumber,
        message: rowIssues.join("; "),
        raw,
      });
      return;
    }

    parsed.push({
      unit,
      difficulty,
      question,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      explanation: explanation || undefined,
    });
  });

  return { rows: parsed, issues };
}

export function parseQuestionsFromBuffer(
  buffer: ArrayBuffer,
  unitNames: Set<string>
) {
  const workbook = XLSX.read(buffer, { type: "array" });
  return parseQuestionsFromWorkbook(workbook, unitNames);
}
