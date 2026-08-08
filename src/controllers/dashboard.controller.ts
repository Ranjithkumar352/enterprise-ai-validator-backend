import { Response } from "express";
import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

export const getDashboardStats = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const datasets = await Dataset.find({
      uploadedBy: req.user._id,
    });

    const totalUploads = datasets.length;

    const totalRows = datasets.reduce(
      (sum, item) => sum + item.totalRows,
      0
    );

    const totalColumns = datasets.reduce(
      (sum, item) => sum + item.totalColumns,
      0
    );

    const completed = datasets.filter(
      (d) => d.validationStatus === "Completed"
    ).length;

    const pending = datasets.filter(
      (d) => d.validationStatus === "Pending"
    ).length;

    return res.json({
      success: true,
      stats: {
        totalUploads,
        totalRows,
        totalColumns,
        completed,
        pending,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};