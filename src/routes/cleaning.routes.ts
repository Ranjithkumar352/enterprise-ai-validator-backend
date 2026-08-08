import { Router } from "express";

import { protect } from "../middleware/auth.middleware";

import {
  cleanDatasetController,
} from "../controllers/cleaning.controller";

const router = Router();

router.post(
  "/",
  protect,
  cleanDatasetController
);

export default router;