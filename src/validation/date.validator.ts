import { ValidationIssue } from "./types";

export function validateDates(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  rows.forEach((row, rowIndex) => {
    Object.entries(row).forEach(([column, value]) => {
      if (
        column.toLowerCase().includes("date")
      ) {
        const date = new Date(
          String(value)
        );

        if (
          String(value).trim() &&
          isNaN(date.getTime())
        ) {
          issues.push({
            type: "Invalid Date",
            row: rowIndex + 2,
            column,
            value,
            message: "Invalid date",
          });
        }
      }
    });
  });

  return issues;
}