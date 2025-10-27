// Types for API responses and domain models

export enum CaseStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  DONE = 'DONE',
  FAILED = 'FAILED',
  NEEDS_MORE_DOCS = 'NEEDS_MORE_DOCS',
}

export enum DocumentTypeHint {
  PAYSLIP = 'PAYSLIP',
  TAX_NOTICE = 'TAX_NOTICE',
  EXPENSE = 'EXPENSE',
  UNKNOWN = 'UNKNOWN',
}

export interface Case {
  case_id: string;
  customer_ref: string;
  status: CaseStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateCaseRequest {
  customer_ref: string;
  sla_mode?: 'AUTO' | 'MANUAL';
}

export interface CreateCaseResponse {
  case_id: string;
}

export interface PresignRequest {
  filename: string;
  content_type: string;
  type_hint: DocumentTypeHint;
}

export interface PresignResponse {
  url: string;
  storage_key: string;
  expires_at: string;
  type_hint: DocumentTypeHint;
}

export interface DocumentNotifyRequest {
  storage_key: string;
}

export interface DocumentNotifyResponse {
  document_id: string;
  status: string;
}

export interface CaseStatusResponse {
  status: CaseStatus;
  eta_seconds?: number;
  received_docs?: number;
}

export interface Alert {
  code: string;
  severity: 'LOW' | 'MED' | 'HIGH';
  message: string;
}

export interface ResultResponse {
  solvable: boolean;
  debtRatio: number;
  incomeMonthly: number;
  chargesMonthly: number;
}

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  storageKey?: string;
  typeHint: DocumentTypeHint;
}
