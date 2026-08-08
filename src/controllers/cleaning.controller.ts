import { Response } from "express";
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import XLSX from "xlsx";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

import {
  cleanDataset,
  CleaningOptions,
} from "../services/cleaning.service";

import { ValidationIssue } from "../validation/types";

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

export const cleanDatasetController = async (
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

    if (!datasetId) {
      return res.status(400).json({
        success: false,
        message: "Dataset ID is required",
      });
    }

    // Find dataset belonging to logged-in user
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

    let datasetRows: any[] =
      Array.isArray(rows) && rows.length > 0
        ? rows
        : [];

    // =====================================
    // Read original uploaded file if rows
    // were not provided by frontend
    // =====================================

    if (datasetRows.length === 0) {
      const filePath = path.join(
        __dirname,
        "../../uploads",
        dataset.fileName
      );

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message:
            "Original dataset file not found on server",
        });
      }

      if (dataset.fileType === ".csv") {
        datasetRows =
          await readCSV(filePath);
      } else if (
        dataset.fileType === ".xlsx"
      ) {
        datasetRows =
          readExcel(filePath);
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Unsupported dataset file type",
        });
      }
    }

    // =====================================
    // Use stored validation issues when
    // frontend doesn't send them
    // =====================================

    const validationIssues =
      Array.isArray(issues) &&
      issues.length > 0
        ? issues
        : (dataset.validationIssues ||
            []) as ValidationIssue[];

    // =====================================
    // Run cleaning
    // =====================================

    const result = cleanDataset(
      datasetRows,
      validationIssues,
      options || {}
    );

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
      message: error.message,
    });
  }
};