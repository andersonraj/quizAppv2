import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";

import { parseQuestionsFromWorkbook } from "@/lib/excel/parse-questions";

function makeWorkbook(rows: Record<string, string>[]) {
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Questions");
  return workbook;
}

describe("parseQuestionsFromWorkbook", () => {
  it("parses valid rows", () => {
    const workbook = makeWorkbook([
      {
        unit: "Safety & Tools",
        difficulty: "Easy",
        question: "What is PPE?",
        option_a: "Personal protective equipment",
        option_b: "Process performance evaluation",
        option_c: "Power phase engine",
        option_d: "None",
        correct_option: "A",
        explanation: "PPE keeps you safe.",
      },
    ]);

    const { rows, issues } = parseQuestionsFromWorkbook(
      workbook,
      new Set(["Safety & Tools"])
    );

    expect(issues).toHaveLength(0);
    expect(rows).toHaveLength(1);
    expect(rows[0].correctOption).toBe("A");
  });

  it("flags missing units and invalid difficulty", () => {
    const workbook = makeWorkbook([
      {
        unit: "Unknown Unit",
        difficulty: "Harder",
        question: "Question?",
        option_a: "A",
        option_b: "B",
        option_c: "C",
        option_d: "D",
        correct_option: "A",
        explanation: "",
      },
    ]);

    const { rows, issues } = parseQuestionsFromWorkbook(workbook, new Set());

    expect(rows).toHaveLength(0);
    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("Unit does not exist");
    expect(issues[0].message).toContain("Difficulty must be");
  });
});
