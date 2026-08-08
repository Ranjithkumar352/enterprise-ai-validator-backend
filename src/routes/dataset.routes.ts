import { Router } from "express";

import {
  getDatasets,
  getValidationResults,
  getReports,
  getDataset,
  deleteDataset,
} from "../controllers/dataset.controller";

import { protect } from "../middleware/auth.middleware";

const router = Router();

router.get("/", protect, getDatasets);
router.get(
  "/validations",
  protect,
  getValidationResults
);
router.get(
  "/reports",
  protect,
  getReports
);
router.get("/:id", protect, getDataset);

router.delete("/:id", protect, deleteDataset);

export default router;