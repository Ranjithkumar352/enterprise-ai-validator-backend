import { Response } from "express";
import PDFDocument from "pdfkit";

import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

export const generateValidationPDF =
  async (
    req: AuthRequest,
    res: Response
  ) => {
    try {
      // =====================================
      // Find Dataset
      // =====================================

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

      // =====================================
      // Create PDF
      // =====================================

      const doc =
        new PDFDocument({
          margin: 50,
        });

      const safeName =
        dataset.originalName.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );

      const filename =
        `${safeName}-validation-report.pdf`;

      // =====================================
      // Response Headers
      // =====================================

      res.setHeader(
        "Content-Type",
        "application/pdf"
      );

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );

      doc.pipe(res);

      // =====================================
      // Title
      // =====================================

      doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .text(
          "Enterprise AI Validator",
          {
            align: "center",
          }
        );

      doc.moveDown();

      doc
        .fontSize(18)
        .text(
          "Validation Report",
          {
            align: "center",
          }
        );

      doc.moveDown();

      // =====================================
      // Dataset Information
      // =====================================

      doc
        .fontSize(12)
        .font("Helvetica")
        .text(
          `Dataset: ${dataset.originalName}`
        );

      doc.text(
        `Generated: ${new Date().toLocaleString()}`
      );

      doc.moveDown();

      // =====================================
      // Dataset Summary
      // =====================================

      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .text(
          "Dataset Summary"
        );

      doc.moveDown(0.5);

      doc
        .fontSize(12)
        .font("Helvetica")
        .text(
          `Rows: ${dataset.totalRows}`
        );

      doc.text(
        `Columns: ${dataset.totalColumns}`
      );

      doc.text(
        `File Type: ${dataset.fileType}`
      );

      doc.text(
        `Validation Score: ${
          dataset.validationScore ??
          0
        }%`
      );

      doc.text(
        `Total Issues: ${
          dataset.validationIssues
            ?.length || 0
        }`
      );

      doc.moveDown();

      // =====================================
      // Validation Status
      // =====================================

      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .text(
          "Validation Status"
        );

      doc.moveDown(0.5);

      doc
        .fontSize(12)
        .font("Helvetica")
        .text(
          dataset.validationStatus ||
            "Unknown"
        );

      doc.moveDown();

      // =====================================
      // Validation Issues
      // =====================================

      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .text(
          "Validation Issues"
        );

      doc.moveDown(0.5);

      const issues =
        dataset.validationIssues ||
        [];

      if (issues.length === 0) {
        doc
          .fontSize(12)
          .font("Helvetica")
          .text(
            "No validation issues were detected."
          );
      } else {
        issues.forEach(
          (
            issue: any,
            index: number
          ) => {
            doc
              .fontSize(11)
              .font(
                "Helvetica-Bold"
              )
              .text(
                `${index + 1}. ${
                  issue.type ||
                  "Issue"
                }`
              );

            doc
              .fontSize(10)
              .font("Helvetica")
              .text(
                `Severity: ${
                  issue.severity ||
                  "N/A"
                }`
              );

            if (
              issue.row !==
              undefined
            ) {
              doc.text(
                `Row: ${issue.row}`
              );
            }

            if (
              issue.column !==
              undefined
            ) {
              doc.text(
                `Column: ${issue.column}`
              );
            }

            doc.text(
              `Message: ${
                issue.message ||
                "No message"
              }`
            );

            doc.moveDown(0.5);
          }
        );
      }

      doc.moveDown();

      // =====================================
      // Footer
      // =====================================

      doc
        .fontSize(10)
        .fillColor("gray")
        .text(
          "Generated by Enterprise AI Validator"
        );

      doc.end();
    } catch (error: any) {
      console.error(
        "PDF generation error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "PDF generation failed",
      });
    }
  };