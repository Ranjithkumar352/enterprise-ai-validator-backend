import { validateMissingValues } from "./missing.validator";
import { validateDuplicateRows } from "./duplicate.validator";
import { validateEmails } from "./email.validator";
import { validateNumericValues } from "./numeric.validator";
import { validateDates } from "./date.validator";
import { validateEmptyColumns } from "./empty-column.validator";
import { validateDataTypes } from "./datatype.validator";
import { validateOutliers } from "./outlier.validator";

import { addSeverity } from "./severity.service";
import { generateSuggestions } from "./suggestions.service";

import {
  ValidationIssue,
  ValidationResult,
} from "./types";

export function validateDataset(
  rows: any[]
): ValidationResult {
  const rawIssues: ValidationIssue[] = [
    ...validateMissingValues(rows),
    ...validateDuplicateRows(rows),
    ...validateEmails(rows),
    ...validateNumericValues(rows),
    ...validateDates(rows),
    ...validateEmptyColumns(rows),
    ...validateDataTypes(rows),
    ...validateOutliers(rows),
  ];

  const issues = addSeverity(rawIssues);

  const errors = issues.filter(
    (issue) => issue.severity === "error"
  );

  const warnings = issues.filter(
    (issue) => issue.severity === "warning"
  );

  const totalRows = rows.length;

  const totalColumns =
    rows.length > 0
      ? Object.keys(rows[0]).length
      : 0;

  const totalCells =
    totalRows * totalColumns;

  const errorCount = errors.length;

  const score =
    totalCells === 0
      ? 100
      : Math.max(
          0,
          Math.round(
            ((totalCells - errorCount) /
              totalCells) *
              100
          )
        );

  const suggestions =
    generateSuggestions(issues);

  return {
    totalRows,
    totalColumns,
    issues,
    errors,
    warnings,
    score,
    suggestions,
  };
}