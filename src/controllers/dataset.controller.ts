import { Response } from "express";
import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

// =====================================
// GET ALL DATASETS
// =====================================

export const getDatasets = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const datasets = await Dataset.find({
      uploadedBy: req.user!._id,
    })
      .select(
        "originalName validationScore validationStatus validationIssues totalRows totalColumns fileType createdAt"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      success: true,
      count: datasets.length,
      datasets,
    });
  } catch (error: any) {
    console.error(
      "Get datasets error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch datasets",
    });
  }
};

// =====================================
// GET VALIDATION RESULTS
// =====================================

export const getValidationResults = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const datasets = await Dataset.find({
      uploadedBy: req.user!._id,
    })
      .select(
        "originalName validationScore validationIssues validationStatus totalRows totalColumns createdAt"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      success: true,
      validations: datasets,
    });
  } catch (error: any) {
    console.error(
      "Get validation results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch validation results",
    });
  }
};

// =====================================
// GET REPORTS
// =====================================

export const getReports = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const reports = await Dataset.find({
      uploadedBy: req.user!._id,
    })
      .select(
        "originalName validationScore validationStatus validationIssues totalRows totalColumns fileType createdAt"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      success: true,
      reports,
    });
  } catch (error: any) {
    console.error(
      "Get reports error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch reports",
    });
  }
};

// =====================================
// GET SINGLE DATASET
// =====================================

export const getDataset = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const dataset =
      await Dataset.findOne({
        _id: req.params.id,
        uploadedBy: req.user!._id,
      });

    if (!dataset) {
      return res.status(404).json({
        success: false,
        message:
          "Dataset not found",
      });
    }

    return res.json({
      success: true,
      dataset,
    });
  } catch (error: any) {
    console.error(
      "Get dataset error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch dataset",
    });
  }
};

// =====================================
// DOWNLOAD DATASET AS CSV
// =====================================

export const downloadDatasetCSV =
  async (
    req: AuthRequest,
    res: Response
  ) => {
    try {
      // Find dataset belonging to
      // currently logged-in user
      const dataset =
        await Dataset.findOne({
          _id: req.params.id,
          uploadedBy:
            req.user!._id,
        });

      if (!dataset) {
        return res.status(404).json({
          success: false,
          message:
            "Dataset not found",
        });
      }

      // Get rows stored in MongoDB
      const rows: any[] =
        Array.isArray(dataset.data)
          ? dataset.data
          : [];

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Dataset data not found",
        });
      }

      // =====================================
      // Collect all columns
      // =====================================

      const columnSet =
        new Set<string>();

      rows.forEach((row) => {
        if (
          row &&
          typeof row === "object"
        ) {
          Object.keys(row).forEach(
            (key) =>
              columnSet.add(key)
          );
        }
      });

      const columns =
        Array.from(columnSet);

      if (columns.length === 0) {
        return res.status(400).json({
          success: false,
          message:
            "Dataset contains no columns",
        });
      }

      // =====================================
      // CSV escaping
      // =====================================

      const escapeCSV = (
        value: any
      ): string => {
        if (
          value === null ||
          value === undefined
        ) {
          return "";
        }

        const stringValue =
          String(value);

        return `"${stringValue.replace(
          /"/g,
          '""'
        )}"`;
      };

      // =====================================
      // Build CSV
      // =====================================

      const header =
        columns
          .map(escapeCSV)
          .join(",");

      const csvRows =
        rows.map((row) =>
          columns
            .map((column) =>
              escapeCSV(
                row?.[column]
              )
            )
            .join(",")
        );

      const csvContent = [
        header,
        ...csvRows,
      ].join("\n");

      // =====================================
      // Filename
      // =====================================

      const baseName =
        dataset.originalName
          .replace(
            /\.[^/.]+$/,
            ""
          )
          .replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
          );

      const filename =
        `${baseName}-dataset.csv`;

      // =====================================
      // Response
      // =====================================

      res.setHeader(
        "Content-Type",
        "text/csv; charset=utf-8"
      );

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );

      return res.send(
        csvContent
      );
    } catch (error: any) {
      console.error(
        "CSV download error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Failed to download CSV",
      });
    }
  };

// =====================================
// DELETE DATASET
// =====================================

export const deleteDataset = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const dataset =
      await Dataset.findOneAndDelete({
        _id: req.params.id,
        uploadedBy:
          req.user!._id,
      });

    if (!dataset) {
      return res.status(404).json({
        success: false,
        message:
          "Dataset not found",
      });
    }

    return res.json({
      success: true,
      message:
        "Dataset deleted successfully",
    });
  } catch (error: any) {
    console.error(
      "Delete dataset error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to delete dataset",
    });
  }
};