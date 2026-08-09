import { Response } from "express";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

import {
  cleanDataset,
  CleaningOptions,
} from "../services/cleaning.service";

import { ValidationIssue } from "../validation/types";

export const cleanDatasetController =
  async (
    req: AuthRequest,
    res: Response
  ) => {
    try {
      const {
        datasetId,
        options,
        rows,
        issues,
      } = req.body as {
        datasetId: string;
        options: CleaningOptions;
        rows?: any[];
        issues?: ValidationIssue[];
      };

      // =====================================
      // Validate Dataset ID
      // =====================================

      if (!datasetId) {
        return res.status(400).json({
          success: false,
          message:
            "Dataset ID is required",
        });
      }

      // =====================================
      // Find Dataset
      // =====================================

      const dataset =
        await Dataset.findOne({
          _id: datasetId,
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

      // =====================================
      // Get Dataset Rows
      // =====================================
      //
      // Prefer rows sent by frontend.
      // Otherwise use MongoDB data.
      //

      const datasetRows =
        Array.isArray(rows) &&
        rows.length > 0
          ? rows
          : Array.isArray(
              dataset.data
            )
          ? dataset.data
          : [];

      if (
        datasetRows.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Dataset contains no data",
        });
      }

      // =====================================
      // Validation Issues
      // =====================================

      const validationIssues =
        Array.isArray(issues) &&
        issues.length > 0
          ? issues
          : ((dataset.validationIssues ||
              []) as ValidationIssue[]);

      // =====================================
      // Run Cleaning
      // =====================================

      const result =
        cleanDataset(
          datasetRows,
          validationIssues,
          options || {}
        );

      // =====================================
      // Response
      // =====================================

      return res.json({
        success: true,

        message:
          "Dataset cleaned successfully",

        datasetId,

        result,
      });
    } catch (error: any) {
      console.error(
        "Cleaning error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Dataset cleaning failed",
      });
    }
  };