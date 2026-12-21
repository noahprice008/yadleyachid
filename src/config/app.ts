export const PAYMENT_MODE = "free" as const;
export const MAX_FILES = 100;
export const MAX_TOTAL_MB = 1500;
/** A month whose income and expenses differ by more than this (either way) is flagged for review. */
export const DISCREPANCY_THRESHOLD = 2000;
export const MAX_FILE_MB = 14;
export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const ACCEPTED_FILE_EXTENSIONS = ".pdf,.jpg,.jpeg,.png,.webp";
export const MAX_CONCURRENT_EXTRACTIONS = 1;
export const MAX_EXTRACTION_RETRIES = 3;
/** Price charged for one completed report, in NIS. Used by the admin dashboard revenue figures. */
export const REPORT_PRICE_NIS = 20;
/** A receipt dated further than this from the report period is left out. Statements are exempt. */
export const RECEIPT_DATE_TOLERANCE_DAYS = 3;
/** Photos taken with the camera are scaled down to this long edge before reading. */
export const CAPTURE_MAX_EDGE_PX = 2200;
