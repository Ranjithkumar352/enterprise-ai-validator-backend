import { Router } from "express";

import {
  getDatasets,
  getValidationResults,
  getReports,
  getDataset,
  downloadDatasetCSV,
  deleteDataset,
} from "../controllers/dataset.controller";

import { protect } from "../middleware/auth.middleware";

const router = Router();

// Get all datasets
router.get(
  "/",
  protect,
  getDatasets
);

// Get validation results
router.get(
  "/validations",
  protect,
  getValidationResults
);

// Get reports
router.get(
  "/reports",
  protect,
  getReports
);

// Download CSV
router.get(
  "/:id/csv",
  protect,
  downloadDatasetCSV
);

// Get single dataset
router.get(
  "/:id",
  protect,
  getDataset
);

// Delete dataset
router.delete(
  "/:id",
  protect,
  deleteDataset
);

export default router;