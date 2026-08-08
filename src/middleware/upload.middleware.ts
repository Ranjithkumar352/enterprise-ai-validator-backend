import multer from "multer";
import path from "path";

// Use memory storage so uploaded files are processed directly
// without depending on Render's local filesystem.
const storage = multer.memoryStorage();

const fileFilter: multer.Options["fileFilter"] = (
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

export const upload = multer({
  storage,
  fileFilter,
});