import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, "uploads/");
  },

  filename(req, file, cb) {
    const uniqueName =
      Date.now() + path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

const fileFilter: multer.Options["fileFilter"] = (
  req,
  file,
  cb
) => {
  const allowed = [
    ".csv",
    ".xlsx",
  ];

  const ext = path.extname(file.originalname);

  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only CSV and XLSX files are allowed."));
  }
};

export const upload = multer({
  storage,
  fileFilter,
});