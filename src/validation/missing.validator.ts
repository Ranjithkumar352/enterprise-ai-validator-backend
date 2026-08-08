import { ValidationIssue } from "./types";

export function validateMissingValues(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  rows.forEach((row, rowIndex) => {
    Object.entries(row).forEach(([column, value]) => {
      if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
      ) {
        issues.push({
          type: "Missing Value",
          row: rowIndex + 2, // +2 because row 1 is the CSV header
          column,
          value,
          message: `${column} is empty`,
        });
      }
    });
  });

  return issues;
}