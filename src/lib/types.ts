export type Language = "he" | "en";
export type ReportLength = 2 | 6;
export type Direction = "income" | "expense";
export type ReportSection = "income" | "expense";
export type FileStatus = "waiting" | "reading" | "done" | "problem";

export type DocType =
  | "bank_statement"
  | "credit_card"
  | "payslip"
  | "utility_bill"
  | "receipt"
  | "national_insurance"
  | "pension"
  | "rent"
  | "mortgage"
  | "other"
  | "unreadable";

export interface ReportDetails {
  fullName: string;
  idNumber: string;
  trusteeFileNumber: string;
  insolvencyFileNumber: string;
  periodMonths: ReportLength;
  startMonth: string;
  householdSize: number;
  hasSpouse: boolean;
  childrenCount: number;
  childUnder3BothWorking: boolean;
  address: string;
  phone: string;
  acknowledged: boolean;
}

export interface UploadedDocument {
  id: string;
  file: File;
  status: FileStatus;
  attempts: number;
  docType?: DocType;
  periodCovered: string[];
  issues: string[];
}

export interface ExtractedItem {
  date: string;
  description: string;
  amount: number;
  direction: Direction;
  lineKey: string;
  confidence: number;
}

export interface ExtractResponse {
  ok: boolean;
  docType: DocType;
  periodCovered: string[];
  items: ExtractedItem[];
  issues: string[];
}

export interface CellFlag {
  lineKey: string;
  month: string;
  reason: string;
  confidence: number;
}

export interface CompileResponse {
  cells: Record<string, Record<string, number>>;
  flags: CellFlag[];
  missingMonths: {
    bank: string[];
    creditCard: string[];
  };
}

export interface CustomLine {
  id: string;
  section: ReportSection;
  label: string;
}

export interface ExtractionRecord extends ExtractResponse {
  fileId: string;
}
