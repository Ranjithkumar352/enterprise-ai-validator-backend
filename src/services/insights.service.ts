import { ValidationIssue } from "../validation/types";

interface DatasetInsights {
  quality: string;
  missingData: string;
  risks: string[];
  recommendations: string[];
  summary: string;
}

export function generateDataInsights(
  rows: any[],
  issues: ValidationIssue[],
  score: number
): DatasetInsights {
  const totalRows = rows.length;

  const totalColumns =
    rows.length > 0
      ? Object.keys(rows[0]).length
      : 0;

  const totalCells =
    totalRows * totalColumns;

  const missingCount = issues.filter(
    (issue) =>
      issue.type === "Missing Value" ||
      issue.type === "Empty Column"
  ).length;

  const duplicateCount = issues.filter(
    (issue) =>
      issue.type === "Duplicate Row"
  ).length;

  const invalidTypeCount = issues.filter(
    (issue) =>
      issue.type === "Invalid Data Type"
  ).length;

  const outlierCount = issues.filter(
    (issue) =>
      issue.type === "Outlier"
  ).length;

  const quality =
    score >= 90
      ? "Excellent"
      : score >= 75
      ? "Good"
      : score >= 50
      ? "Needs Improvement"
      : "Poor";

  const missingData =
    missingCount === 0
      ? "No significant missing data was detected."
      : `${missingCount} missing or empty data issue(s) were detected across the dataset.`;

  const risks: string[] = [];

  if (missingCount > 0) {
    risks.push(
      "Missing values may affect analysis accuracy."
    );
  }

  if (duplicateCount > 0) {
    risks.push(
      "Duplicate records may cause inaccurate counts and aggregations."
    );
  }

  if (invalidTypeCount > 0) {
    risks.push(
      "Inconsistent data types may cause processing or calculation errors."
    );
  }

  if (outlierCount > 0) {
    risks.push(
      "Outliers were detected and should be reviewed before analysis."
    );
  }

  if (risks.length === 0) {
    risks.push(
      "No major data quality risks were detected."
    );
  }

  const recommendations: string[] = [];

  if (missingCount > 0) {
    recommendations.push(
      "Review and fill missing values using appropriate business rules."
    );
  }

  if (duplicateCount > 0) {
    recommendations.push(
      "Remove duplicate records before downstream analysis."
    );
  }

  if (invalidTypeCount > 0) {
    recommendations.push(
      "Standardize column data types before processing."
    );
  }

  if (outlierCount > 0) {
    recommendations.push(
      "Review detected outliers and determine whether they are legitimate."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "The dataset is ready for further analysis."
    );
  }

  const summary = `The dataset contains ${totalRows} rows and ${totalColumns} columns with an overall data quality score of ${score}%. The assessed quality is ${quality.toLowerCase()}. ${missingData} ${risks[0]}`;

  return {
    quality,
    missingData,
    risks,
    recommendations,
    summary,
  };
}