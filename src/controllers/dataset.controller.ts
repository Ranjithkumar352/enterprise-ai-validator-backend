import { Request, Response } from "express";
import Dataset from "../models/dataset.model";
import { AuthRequest } from "../middleware/auth.middleware";

// GET ALL DATASETS
export const getDatasets = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const datasets = await Dataset.find({
      uploadedBy: req.user._id,
    }).sort({
      createdAt: -1,
    });

    return res.json({
      success: true,
      count: datasets.length,
      datasets,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// GET VALIDATION RESULTS

export const getValidationResults = async (
  req: AuthRequest,
  res: Response
) => {
  try {

    const datasets = await Dataset.find({
      uploadedBy: req.user._id,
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

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
// GET REPORTS

export const getReports = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const reports = await Dataset.find({
      uploadedBy: req.user._id,
    })
      .select(
        "originalName validationScore validationStatus validationIssues totalRows totalColumns createdAt"
      )
      .sort({
        createdAt: -1,
      });

    res.json({
      success: true,
      reports,
    });

  } catch (error: any) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
// GET SINGLE DATASET
export const getDataset = async (
  req: Request,
  res: Response
) => {
  try {
    const dataset = await Dataset.findById(
      req.params.id
    );

    if (!dataset) {
      return res.status(404).json({
        success: false,
        message: "Dataset not found",
      });
    }

    return res.json({
      success: true,
      dataset,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// DELETE DATASET
export const deleteDataset = async (
  req: Request,
  res: Response
) => {
  try {
    await Dataset.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      success: true,
      message: "Dataset deleted successfully",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};