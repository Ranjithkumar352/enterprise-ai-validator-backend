import { Response } from "express";
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import XLSX from "xlsx";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";
import { validateDataset } from "../validation/validator.service";
import { generateDataInsights } from "../services/insights.service";

export const uploadDataset = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const file = req.file;

    const ext = path
      .extname(file.originalname)
      .toLowerCase();

    let rows: any[] = [];

    // =========================
    // CSV Parsing
    // =========================

    if (ext === ".csv") {
      rows = await new Promise<any[]>(
        (resolve, reject) => {
          const results: any[] = [];

          fs.createReadStream(file.path)
            .pipe(csv())
            .on("data", (data) => {
              results.push(data);
            })
            .on("end", () => {
              resolve(results);
            })
            .on("error", reject);
        }
      );
    }

    // =========================
    // Excel Parsing
    // =========================

    if (ext === ".xlsx") {
      const workbook = XLSX.readFile(
        file.path
      );

      const sheetName =
        workbook.SheetNames[0];

      rows = XLSX.utils.sheet_to_json(
        workbook.Sheets[sheetName]
      );
    }

    // =========================
    // Dataset Information
    // =========================

    const totalRows = rows.length;

    const totalColumns =
      rows.length > 0
        ? Object.keys(rows[0]).length
        : 0;

    // =========================
    // Validation
    // =========================

    const validation =
      validateDataset(rows);

    // =========================
    // AI Data Insights
    // Rule-based implementation
    // =========================

    const insights =
      generateDataInsights(
        rows,
        validation.issues,
        validation.score
      );

    // =========================
    // Save Dataset
    // =========================

    const dataset =
      await Dataset.create({
        fileName: file.filename,

        originalName:
          file.originalname,

        uploadedBy:
          req.user._id,

        totalRows,

        totalColumns,

        fileSize: file.size,

        fileType: ext,

        validationStatus:
          validation.issues.length > 0
            ? "Pending"
            : "Completed",

        validationScore:
          validation.score,

        validationIssues:
          validation.issues,
      });

    // =========================
    // Response
    // =========================

    return res.status(201).json({
      success: true,

      message:
        "Dataset uploaded successfully",

      dataset,

      validation: {
        score: validation.score,

        issues: validation.issues,

        errors: validation.errors,

        warnings: validation.warnings,

        suggestions:
          validation.suggestions,
      },

      insights,

      preview:
        rows.slice(0, 10),
    });
  } catch (error: any) {
    console.error(
      "Dataset upload error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};