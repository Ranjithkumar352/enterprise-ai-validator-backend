export type ValidationSeverity = "error" | "warning";

export interface ValidationIssue {
  type: string;
  message: string;
  row?: number;
  column?: string;
  value?: unknown;
  severity?: ValidationSeverity;
}

export interface ValidationResult {
  totalRows: number;
  totalColumns: number;
  issues: ValidationIssue[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  score: number;
  suggestions: string[];
}