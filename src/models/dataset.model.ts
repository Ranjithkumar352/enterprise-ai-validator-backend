import mongoose, { Schema, Document } from "mongoose";

export interface IValidationIssue {
  type: string;
  row: number;
  column: string;
  value: any;
  message: string;
  severity: "error" | "warning";
}

export interface IDataset extends Document {
  fileName: string;
  originalName: string;
  uploadedBy: mongoose.Types.ObjectId;

  totalRows: number;
  totalColumns: number;
  fileSize: number;
  fileType: string;

  validationStatus: "Pending" | "Completed";
  validationScore: number;

  validationIssues: IValidationIssue[];

  // Parsed dataset rows stored in MongoDB
  data: any[];
}

const datasetSchema = new Schema(
  {
    fileName: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    totalRows: {
      type: Number,
      default: 0,
    },

    totalColumns: {
      type: Number,
      default: 0,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    fileType: {
      type: String,
      required: true,
    },

    validationStatus: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
    },

    validationScore: {
      type: Number,
      default: 0,
    },

    validationIssues: [
      {
        type: {
          type: String,
        },

        row: {
          type: Number,
        },

        column: {
          type: String,
        },

        value: {
          type: Schema.Types.Mixed,
        },

        message: {
          type: String,
        },

        severity: {
          type: String,
          enum: ["error", "warning"],
          default: "error",
        },
      },
    ],

    // =====================================
    // IMPORTANT:
    // Store parsed CSV/XLSX rows in MongoDB
    // =====================================

    data: {
      type: [Schema.Types.Mixed],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Dataset",
  datasetSchema
);