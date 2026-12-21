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
  /** Secondary mode: 12 consecutive months, produced as six separate 2-month reports. */
  splitYear: boolean;
  startMonth: string;
  householdSize: number;
  hasSpouse: boolean;
  childrenCount: number;
  childUnder3BothWorking: boolean;
  address: string;
  phone: string;
  /** Optional. Used only to pre-fill the reminder box; never sent anywhere else or printed in the report. */
  reminderEmail: string;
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
  /** Set by the reading service; used by the compile step to avoid double counting. */
  docType?: string;
  holder?: string;
  isCardSettlement?: boolean;
  sourceRef?: string;
}

/** Personal details the extraction found in a document. Only values actually present are returned. */
export type ExtractedProfile = Partial<
  Pick<
    ReportDetails,
    | "fullName"
    | "idNumber"
    | "address"
    | "phone"
    | "hasSpouse"
    | "childrenCount"
    | "childUnder3BothWorking"
  >
>;

export interface ExtractResponse {
  ok: boolean;
  profile?: ExtractedProfile;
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
  /** "estimate" marks an amount filled in from the statements rather than read from a receipt. */
  kind?: "estimate";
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
