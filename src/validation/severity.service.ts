import {
  ValidationIssue,
  ValidationSeverity,
} from "./types";

const WARNING_TYPES = new Set([
  "Outlier",
]);

export function getSeverity(
  type: string
): ValidationSeverity {
  if (WARNING_TYPES.has(type)) {
    return "warning";
  }

  return "error";
}

export function addSeverity(
  issues: ValidationIssue[]
): ValidationIssue[] {
  return issues.map((issue) => ({
    ...issue,
    severity: getSeverity(issue.type),
  }));
}