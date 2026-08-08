import { ValidationIssue } from "./types";

type DataType = "number" | "date" | "boolean" | "string";

function detectType(value: any): DataType {
  if (value === null || value === undefined) {
    return "string";
  }

  const text = String(value).trim();

  if (text === "") {
    return "string";
  }

  // Boolean
  if (
    text.toLowerCase() === "true" ||
    text.toLowerCase() === "false"
  ) {
    return "boolean";
  }

  // Number
  if (
    !Number.isNaN(Number(text)) &&
    text !== ""
  ) {
    return "number";
  }

  // Date
  const date = new Date(text);

  if (!Number.isNaN(date.getTime())) {
    return "date";
  }

  return "string";
}

export function validateDataTypes(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!rows.length) {
    return issues;
  }

  const columns = Object.keys(rows[0]);

  for (const column of columns) {
    const values = rows
      .map((row) => row[column])
      .filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          String(value).trim() !== ""
      );

    if (values.length < 2) {
      continue;
    }

    const types = values.map((value) =>
      detectType(value)
    );

    const typeCounts: Record<string, number> = {};

    for (const type of types) {
      typeCounts[type] =
        (typeCounts[type] || 0) + 1;
    }

    const dominantType = Object.entries(
      typeCounts
    ).sort((a, b) => b[1] - a[1])[0][0];

    rows.forEach((row, index) => {
      const value = row[column];

      if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
      ) {
        return;
      }

      const actualType = detectType(value);

      if (actualType !== dominantType) {
        issues.push({
          type: "Invalid Data Type",
          row: index + 1,
          column,
          value,
          message: `Expected ${dominantType} but found ${actualType}`,
        });
      }
    });
  }

  return issues;
}