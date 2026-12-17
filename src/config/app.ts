export const PAYMENT_MODE = "free" as const;
export const MAX_FILES = 100;
export const MAX_FILES_PER_MONTH_RECOMMENDED = 30;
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
export const MAX_CONCURRENT_EXTRACTIONS = 3;
export const MAX_EXTRACTION_RETRIES = 2;
