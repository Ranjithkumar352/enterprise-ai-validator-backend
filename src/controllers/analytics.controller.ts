import { Response } from "express";
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import XLSX from "xlsx";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

const readCSV = async (
  filePath: string
): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const results: any[] = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => {
        results.push(data);
      })
      .on("end", () => {
        resolve(results);
      })
      .on("error", reject);
  });
};

const readExcel = (
  filePath: string
): any[] => {
  const workbook =
    XLSX.readFile(filePath);

  const sheetName =
    workbook.SheetNames[0];

  return XLSX.utils.sheet_to_json(
    workbook.Sheets[sheetName]
  );
};

export const getAnalytics = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { datasetId } = req.params;

    // =====================================
    // Find dataset
    // =====================================

    const dataset =
      await Dataset.findOne({
        _id: datasetId,
        uploadedBy: req.user._id,
      });

    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: "Dataset not found",
      });
    }

    // =====================================
    // Read original dataset
    // =====================================

    const filePath = path.join(
      __dirname,
      "../../uploads",
      dataset.fileName
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message:
          "Original dataset file not found",
      });
    }

    let rows: any[] = [];

    if (dataset.fileType === ".csv") {
      rows = await readCSV(filePath);
    } else if (
      dataset.fileType === ".xlsx"
    ) {
      rows = readExcel(filePath);
    } else {
      return res.status(400).json({
        success: false,
        message:
          "Unsupported dataset file type",
      });
    }

    const totalRows = rows.length;

    const totalColumns =
      rows.length > 0
        ? Object.keys(rows[0]).length
        : 0;

    const issues =
      dataset.validationIssues || [];

    // =====================================
    // Issue classification
    // =====================================

    const errorIssues = issues.filter(
      (issue: any) =>
        issue.severity === "error"
    );

    const warningIssues = issues.filter(
      (issue: any) =>
        issue.severity === "warning"
    );

    const duplicateCount =
      issues.filter(
        (issue: any) =>
          issue.type
            ?.toLowerCase()
            .includes("duplicate")
      ).length;

    const missingValues =
      issues.filter(
        (issue: any) =>
          issue.type
            ?.toLowerCase()
            .includes("missing")
      ).length;

    const emptyColumns =
      issues.filter(
        (issue: any) =>
          issue.type
            ?.toLowerCase()
            .includes("empty")
      ).length;

    // =====================================
    // Invalid rows
    // =====================================

    const invalidRowSet =
      new Set<number>();

    for (const issue of errorIssues) {
      if (
        typeof issue.row === "number" &&
        issue.row > 0
      ) {
        invalidRowSet.add(
          issue.row
        );
      }
    }

    const invalidRows =
      invalidRowSet.size;

    const validRows =
      Math.max(
        totalRows - invalidRows,
        0
      );

    // =====================================
    // Error distribution
    // =====================================

    const errorMap: Record<
      string,
      number
    > = {};

    issues.forEach((issue: any) => {
      const type =
        issue.type || "Other";

      errorMap[type] =
        (errorMap[type] || 0) + 1;
    });

    const errorDistribution =
      Object.entries(errorMap).map(
        ([name, value]) => ({
          name,
          value,
        })
      );

    // =====================================
    // Column completeness
    // =====================================

    const columns =
      rows.length > 0
        ? Object.keys(rows[0])
        : [];

    const columnCompleteness =
      columns.map((column) => {
        const filled = rows.filter(
          (row) => {
            const value =
              row[column];

            return (
              value !== null &&
              value !== undefined &&
              String(value).trim() !== ""
            );
          }
        ).length;

        const percentage =
          totalRows === 0
            ? 0
            : Math.round(
                (filled / totalRows) *
                  100
              );

        return {
          name: column,
          value: percentage,
        };
      });

    // =====================================
    // Department/category distribution
    // =====================================

    const categoryColumn =
      columns.find((column) =>
        [
          "department",
          "category",
          "type",
          "status",
        ].includes(
          column.toLowerCase()
        )
      );

    const categoryMap: Record<
      string,
      number
    > = {};

    if (categoryColumn) {
      rows.forEach((row) => {
        const value =
          String(
            row[categoryColumn] ??
              "Unknown"
          ).trim();

        categoryMap[value] =
          (categoryMap[value] || 0) +
          1;
      });
    }

    const categoryDistribution =
      Object.entries(categoryMap).map(
        ([name, value]) => ({
          name,
          value,
        })
      );

    // =====================================
    // Historical trend
    // =====================================

    const allDatasets =
      await Dataset.find({
        uploadedBy: req.user._id,
      })
        .sort({
          createdAt: 1,
        })
        .select(
          "originalName validationScore createdAt totalRows"
        );

    const trend =
      allDatasets.map(
        (item: any) => ({
          date: item.createdAt,
          name: item.originalName,
          score:
            item.validationScore ?? 0,
          rows:
            item.totalRows ?? 0,
        })
      );

    // =====================================
    // Return analytics
    // =====================================

    return res.json({
      success: true,

      analytics: {
        totalRows,

        totalColumns,

        validRows,

        invalidRows,

        duplicateCount,

        missingValues,

        emptyColumns,

        errorCount:
          errorIssues.length,

        warningCount:
          warningIssues.length,

        dataQualityScore:
          dataset.validationScore ??
          0,

        errorDistribution,

        categoryDistribution,

        columnCompleteness,

        trend,
      },
    });
  } catch (error: any) {
    console.error(
      "Analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};