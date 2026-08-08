import { ValidationIssue } from "./types";

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmails(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  rows.forEach((row, rowIndex) => {
    Object.entries(row).forEach(([column, value]) => {
      if (
        column.toLowerCase().includes("email")
      ) {
        const email = String(value).trim();

        if (
          email &&
          !emailRegex.test(email)
        ) {
          issues.push({
            type: "Invalid Email",
            row: rowIndex + 2,
            column,
            value,
            message: "Invalid email format",
          });
        }
      }
    });
  });

  return issues;
}