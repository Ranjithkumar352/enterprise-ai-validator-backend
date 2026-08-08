import { ValidationIssue } from "./types";

function isNumeric(value: any): boolean {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return false;
  }

  return !Number.isNaN(Number(value));
}

function getQuartile(
  values: number[],
  percentile: number
): number {
  const sorted = [...values].sort((a, b) => a - b);

  const index =
    (sorted.length - 1) * percentile;

  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) {
    return sorted[lower];
  }

  return (
    sorted[lower] +
    (sorted[upper] - sorted[lower]) *
      (index - lower)
  );
}

export function validateOutliers(
  rows: any[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!rows.length) {
    return issues;
  }

  const columns = Object.keys(rows[0]);

  for (const column of columns) {
    const numericRows = rows
      .map((row, index) => ({
        rowIndex: index,
        value: row[column],
      }))
      .filter((item) => isNumeric(item.value));

    // Need enough data for meaningful IQR analysis
    if (numericRows.length < 4) {
      continue;
    }

    const values = numericRows.map((item) =>
      Number(item.value)
    );

    const q1 = getQuartile(values, 0.25);
    const q3 = getQuartile(values, 0.75);

    const iqr = q3 - q1;

    const lowerBound =
      q1 - 1.5 * iqr;

    const upperBound =
      q3 + 1.5 * iqr;

    numericRows.forEach((item) => {
      const value = Number(item.value);

      if (
        value < lowerBound ||
        value > upperBound
      ) {
        issues.push({
          type: "Outlier",
          row: item.rowIndex + 1,
          column,
          value: item.value,
          message: `Value ${item.value} is outside the expected range (${lowerBound.toFixed(
            2
          )} - ${upperBound.toFixed(2)})`,
        });
      }
    });
  }

  return issues;
}