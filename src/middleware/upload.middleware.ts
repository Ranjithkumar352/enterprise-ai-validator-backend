import multer from "multer";
import path from "path";

// =====================================
// Memory Storage
// =====================================
//
// Uploaded files are kept in memory
// and processed immediately.
//
// This avoids depending on Render's
// temporary filesystem.
//

const storage =
  multer.memoryStorage();

// =====================================
// File Filter
// =====================================

const fileFilter:
  multer.Options["fileFilter"] = (
    req,
    file,
    cb
  ) => {
    const allowed = [
      ".csv",
      ".xlsx",
    ];

    const ext = path
      .extname(file.originalname)
      .toLowerCase();

    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only CSV and XLSX files are allowed."
        )
      );
    }
  };

// =====================================
// Multer Upload
// =====================================

export const upload = multer({
  storage,
  fileFilter,
});