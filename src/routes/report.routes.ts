import { Router } from "express";

import { protect } from "../middleware/auth.middleware";

import {
  generateValidationPDF,
} from "../controllers/report.controller";

const router = Router();

router.get(
  "/:id/pdf",
  protect,
  generateValidationPDF
);

export default router;