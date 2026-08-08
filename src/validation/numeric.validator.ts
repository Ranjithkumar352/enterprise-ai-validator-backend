import { ValidationIssue } from "./types";

export function validateNumericValues(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  rows.forEach((row, rowIndex) => {
    Object.entries(row).forEach(([column, value]) => {
      const columnName = column.toLowerCase();

      if (
        columnName.includes("salary") ||
        columnName.includes("amount") ||
        columnName.includes("price")
      ) {
        const number = Number(value);

        if (isNaN(number)) {
          issues.push({
            type: "Invalid Number",
            row: rowIndex + 2,
            column,
            value,
            message: "Not a valid number",
          });
        } else if (number < 0) {
          issues.push({
            type: "Negative Value",
            row: rowIndex + 2,
            column,
            value,
            message: "Negative values are not allowed",
          });
        }
      }
    });
  });

  return issues;
}