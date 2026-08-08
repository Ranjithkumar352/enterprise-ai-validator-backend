import { ValidationIssue } from "./types";

export function validateEmptyColumns(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!rows.length) {
    return issues;
  }

  const columns = Object.keys(rows[0]);

  for (const column of columns) {
    const isEmpty = rows.every((row) => {
      const value = row[column];

      return (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
      );
    });

    if (isEmpty) {
      issues.push({
        type: "Empty Column",
        row: 0,
        column,
        value: null,
        message: `Column "${column}" contains no data`,
      });
    }
  }

  return issues;
}