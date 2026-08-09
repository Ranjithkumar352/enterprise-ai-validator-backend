import { Response } from "express";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

export const getAnalytics = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { datasetId } = req.params;

    // =====================================
    // Find Dataset
    // =====================================

    const dataset =
      await Dataset.findOne({
        _id: datasetId,
        uploadedBy: req.user!._id,
      });

    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: "Dataset not found",
      });
    }

    // =====================================
    // Get Dataset Rows From MongoDB
    // =====================================

    const rows: any[] =
      Array.isArray(dataset.data)
        ? dataset.data
        : [];

    const totalRows =
      rows.length;

    const totalColumns =
      rows.length > 0
        ? Object.keys(rows[0]).length
        : dataset.totalColumns || 0;

    const issues =
      dataset.validationIssues || [];

    // =====================================
    // Issue Classification
    // =====================================

    const errorIssues =
      issues.filter(
        (issue: any) =>
          issue.severity === "error"
      );

    const warningIssues =
      issues.filter(
        (issue: any) =>
          issue.severity === "warning"
      );

    const duplicateCount =
      issues.filter(
        (issue: any) =>
          String(
            issue.type || ""
          )
            .toLowerCase()
            .includes("duplicate")
      ).length;

    const missingValues =
      issues.filter(
        (issue: any) =>
          String(
            issue.type || ""
          )
            .toLowerCase()
            .includes("missing")
      ).length;

    const emptyColumns =
      issues.filter(
        (issue: any) =>
          String(
            issue.type || ""
          )
            .toLowerCase()
            .includes("empty")
      ).length;

    // =====================================
    // Invalid Rows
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
    // Error Distribution
    // =====================================

    const errorMap: Record<
      string,
      number
    > = {};

    issues.forEach(
      (issue: any) => {
        const type =
          issue.type || "Other";

        errorMap[type] =
          (errorMap[type] || 0) + 1;
      }
    );

    const errorDistribution =
      Object.entries(
        errorMap
      ).map(
        ([name, value]) => ({
          name,
          value,
        })
      );

    // =====================================
    // Column Completeness
    // =====================================

    const columns =
      rows.length > 0
        ? Object.keys(rows[0])
        : [];

    const columnCompleteness =
      columns.map(
        (column) => {
          const filled =
            rows.filter(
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
                  (filled /
                    totalRows) *
                    100
                );

          return {
            name: column,
            value: percentage,
          };
        }
      );

    // =====================================
    // Category Distribution
    // =====================================

    const categoryColumn =
      columns.find(
        (column) =>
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
      rows.forEach(
        (row) => {
          const value =
            String(
              row[
                categoryColumn
              ] ?? "Unknown"
            ).trim();

          categoryMap[value] =
            (categoryMap[value] || 0) +
            1;
        }
      );
    }

    const categoryDistribution =
      Object.entries(
        categoryMap
      ).map(
        ([name, value]) => ({
          name,
          value,
        })
      );

    // =====================================
    // Historical Trend
    // =====================================

    const allDatasets =
      await Dataset.find({
        uploadedBy:
          req.user!._id,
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
          date:
            item.createdAt,

          name:
            item.originalName,

          score:
            item.validationScore ??
            0,

          rows:
            item.totalRows ??
            0,
        })
      );

    // =====================================
    // Return Analytics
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
      message:
        error.message ||
        "Failed to generate analytics",
    });
  }
};