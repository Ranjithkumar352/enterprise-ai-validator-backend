import { ValidationIssue } from "./types";

export function generateSuggestions(
  issues: ValidationIssue[]
): string[] {
  const suggestions: string[] = [];

  const types = new Set(
    issues.map((issue) => issue.type)
  );

  if (types.has("Missing Value")) {
    suggestions.push(
      "Review missing values and fill them using an appropriate default, median, or business rule."
    );
  }

  if (types.has("Empty Column")) {
    suggestions.push(
      "Consider removing completely empty columns or providing the missing source data."
    );
  }

  if (types.has("Duplicate Row")) {
    suggestions.push(
      "Remove duplicate records before performing analysis."
    );
  }

  if (types.has("Invalid Email")) {
    suggestions.push(
      "Review email fields and correct invalid email formats."
    );
  }

  if (types.has("Invalid Date")) {
    suggestions.push(
      "Standardize date values using a consistent date format."
    );
  }

  if (
    types.has("Invalid Number") ||
    types.has("Invalid Data Type")
  ) {
    suggestions.push(
      "Convert inconsistent numeric fields to a consistent data type."
    );
  }

  if (types.has("Negative Value")) {
    suggestions.push(
      "Review negative numeric values and verify whether they are valid for the business context."
    );
  }

  if (types.has("Outlier")) {
    suggestions.push(
      "Review outliers manually before removing them because extreme values may represent legitimate business events."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "No immediate improvements are required. The dataset passed the available validation checks."
    );
  }

  return suggestions;
}