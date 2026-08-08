import { ValidationIssue } from "./types";

export function validateDuplicateRows(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seen = new Map<string, number>();

  rows.forEach((row, index) => {
    const key = JSON.stringify(row);

    if (seen.has(key)) {
      issues.push({
        type: "Duplicate Row",
        row: index + 2,
        column: "-",
        value: row,
        message: `Duplicate of row ${seen.get(key)! + 2}`,
      });
    } else {
      seen.set(key, index);
    }
  });

  return issues;
}