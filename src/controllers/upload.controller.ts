import { Response } from "express";
import path from "path";
import csv from "csv-parser";
import XLSX from "xlsx";
import { Readable } from "stream";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";
import { validateDataset } from "../validation/validator.service";
import { generateDataInsights } from "../services/insights.service";

export const uploadDataset = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    // =====================================
    // Check uploaded file
    // =====================================

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const file = req.file;

    // =====================================
    // Get file extension
    // =====================================

    const ext = path
      .extname(file.originalname)
      .toLowerCase();

    // =====================================
    // Validate supported file
    // =====================================

    if (
      ext !== ".csv" &&
      ext !== ".xlsx"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only CSV and XLSX files are supported",
      });
    }

    let rows: any[] = [];

    // =====================================
    // CSV Parsing
    // =====================================

    if (ext === ".csv") {
      rows = await new Promise<any[]>(
        (resolve, reject) => {
          const results: any[] = [];

          Readable.from(
            file.buffer.toString("utf-8")
          )
            .pipe(csv())
            .on("data", (data) => {
              results.push(data);
            })
            .on("end", () => {
              resolve(results);
            })
            .on("error", (error) => {
              reject(error);
            });
        }
      );
    }

    // =====================================
    // Excel Parsing
    // =====================================

    if (ext === ".xlsx") {
      const workbook = XLSX.read(
        file.buffer
      );

      const sheetName =
        workbook.SheetNames[0];

      if (!sheetName) {
        return res.status(400).json({
          success: false,
          message:
            "Excel file contains no worksheets",
        });
      }

      rows = XLSX.utils.sheet_to_json(
        workbook.Sheets[sheetName]
      );
    }

    // =====================================
    // Dataset Information
    // =====================================

    const totalRows = rows.length;

    const totalColumns =
      rows.length > 0
        ? Object.keys(rows[0]).length
        : 0;

    // =====================================
    // Validation
    // =====================================

    const validation =
      validateDataset(rows);

    // =====================================
    // Data Insights
    // =====================================

    const insights =
      generateDataInsights(
        rows,
        validation.issues,
        validation.score
      );

    // =====================================
    // Save Dataset + Parsed Data
    // =====================================

    const dataset =
      await Dataset.create({
        fileName:
          file.originalname,

        originalName:
          file.originalname,

        uploadedBy:
          req.user!._id,

        totalRows,

        totalColumns,

        fileSize:
          file.size,

        fileType:
          ext,

        validationStatus:
          validation.issues.length > 0
            ? "Pending"
            : "Completed",

        validationScore:
          validation.score,

        validationIssues:
          validation.issues,

        // IMPORTANT
        // Save parsed rows in MongoDB
        data: rows,
      });

    // =====================================
    // Response
    // =====================================

    return res.status(201).json({
      success: true,

      message:
        "Dataset uploaded successfully",

      dataset,

      validation: {
        score:
          validation.score,

        issues:
          validation.issues,

        errors:
          validation.errors,

        warnings:
          validation.warnings,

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
      message:
        error.message ||
        "Dataset upload failed",
    });
  }
};