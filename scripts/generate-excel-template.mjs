import * as XLSX from "xlsx";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const rows = [
  {
    unit: "Safety & Tools",
    difficulty: "Easy",
    question: "What does PPE stand for?",
    option_a: "Personal protective equipment",
    option_b: "Power performance evaluation",
    option_c: "Protective procedure entry",
    option_d: "None of the above",
    correct_option: "A",
    explanation: "PPE refers to personal protective equipment.",
  },
];

const sheet = XLSX.utils.json_to_sheet(rows, { header: Object.keys(rows[0]) });
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, sheet, "Questions");

const outputDir = join(process.cwd(), "public", "templates");
mkdirSync(outputDir, { recursive: true });
XLSX.writeFile(workbook, join(outputDir, "questions-template.xlsx"));
