import { Router } from "express";

import { uploadDataset } from "../controllers/upload.controller";
import { protect } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";

const router = Router();

router.post(
  "/",
  protect,
  upload.single("file"),
  uploadDataset
);

export default router;