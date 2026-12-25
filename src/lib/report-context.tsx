import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { compileReport, extractDocument } from "@/lib/api";
import {
  ALL_LINES,
  categorizeRecords,
  fillFromStatements,
  filterReceiptsByDate,
  getAllMonths,
  MISC_LINE_KEY,
  normalizeAmount,
  sumLineByMonth,
  type OutOfPeriodItem,
} from "@/lib/report";
import { MAX_CONCURRENT_EXTRACTIONS, MAX_FILES } from "@/config/app";
import type {
  CellFlag,
  CompileResponse,
  CustomLine,
  ExtractedProfile,
  ExtractionRecord,
  ReportDetails,
  ReportSection,
  UploadedDocument,
} from "@/lib/types";

const INITIAL_DETAILS: ReportDetails = {
  fullName: "",
  idNumber: "",
  trusteeFileNumber: "",
  insolvencyFileNumber: "",
  periodMonths: 2,
  splitYear: false,
  startMonth: "2026-01",
  householdSize: 4,
  hasSpouse: false,
  childrenCount: 0,
  childUnder3BothWorking: false,
  address: "",
  phone: "",
  reminderEmail: "",
  acknowledged: false,
};

interface ReportContextValue {
  details: ReportDetails;
  files: UploadedDocument[];
  cells: Record<string, Record<string, number>>;
  flags: CellFlag[];
  missingMonths: CompileResponse["missingMonths"];
  /** Receipts dated too far from the report period; they were left out of the report. */
  outOfPeriod: OutOfPeriodItem[];
  customLines: CustomLine[];
  manualCells: string[];
  currentStep: number;
  processing: boolean;
  processingError: string;
  hasCompiled: boolean;
  reviewConfirmed: boolean;
  downloadConfirmed: boolean;
  signature: string | null;
  signedAt: string;
  setCurrentStep: (step: number) => void;
  updateDetails: <K extends keyof ReportDetails>(key: K, value: ReportDetails[K]) => void;
  addFiles: (files: File[]) => void;
  removeFile: (id: string) => void;
  processDocuments: (documents?: UploadedDocument[]) => Promise<void>;
  retryDocument: (id: string) => Promise<void>;
  replaceAndProcess: (id: string, file: File) => Promise<void>;
  chooseManualEntry: () => void;
  updateCell: (lineKey: string, month: string, value: string | number) => void;
  addCustomLine: (section: ReportSection) => void;
  updateCustomLabel: (id: string, label: string) => void;
  setReviewConfirmed: (value: boolean) => void;
  setDownloadConfirmed: (value: boolean) => void;
  setSignature: (dataUrl: string | null) => void;
  resetAll: () => void;
}

const ReportContext = createContext<ReportContextValue | null>(null);

function makeDocument(file: File): UploadedDocument {
  return {
    id: crypto.randomUUID(),
    file,
    status: "waiting",
    attempts: 0,
    periodCovered: [],
    issues: [],
  };
}

export function ReportProvider({ children }: { children: ReactNode }) {
  const [details, setDetails] = useState<ReportDetails>(INITIAL_DETAILS);
  const [files, setFiles] = useState<UploadedDocument[]>([]);
  const [cells, setCells] = useState<Record<string, Record<string, number>>>({});
  const [flags, setFlags] = useState<CellFlag[]>([]);
  const [missingMonths, setMissingMonths] = useState<CompileResponse["missingMonths"]>({
    bank: [],
    creditCard: [],
  });
  const [outOfPeriod, setOutOfPeriod] = useState<OutOfPeriodItem[]>([]);
  const [customLines, setCustomLines] = useState<CustomLine[]>([
    { id: "income_evacuee_grant", section: "income", label: "" },
  ]);
  const [manualCells, setManualCells] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [processingError, setProcessingError] = useState("");
  const [hasCompiled, setHasCompiled] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [downloadConfirmed, setDownloadConfirmed] = useState(false);
  const [signature, setSignatureState] = useState<string | null>(null);
  const [signedAt, setSignedAt] = useState("");
  const processingRef = useRef(false);
  const extracted = useRef(new Map<string, ExtractionRecord>());
  const compiledKey = useRef("");
  const editedCells = useRef<Record<string, Record<string, number>>>({});

  const hasData = Boolean(details.fullName || details.idNumber || files.length || hasCompiled);
  useEffect(() => {
    if (!hasData) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasData]);

  const updateDetails = useCallback(
    <K extends keyof ReportDetails>(key: K, value: ReportDetails[K]) => {
      setDetails((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const addFiles = useCallback((incoming: File[]) => {
    if (processingRef.current) return;
    setFiles((current) => {
      const unique = [...current];
      for (const file of incoming) {
        if (
          !unique.some(
            (doc) =>
              doc.file.name === file.name &&
              doc.file.size === file.size &&
              doc.file.lastModified === file.lastModified,
          )
        )
          unique.push(makeDocument(file));
      }
      return unique.slice(0, MAX_FILES);
    });
  }, []);

  const setSignature = useCallback((dataUrl: string | null) => {
    setSignatureState(dataUrl);
    setSignedAt(dataUrl ? new Date().toLocaleDateString("he-IL") : "");
  }, []);

  const removeFile = useCallback((id: string) => {
    if (processingRef.current) return;
    extracted.current.delete(id);
    setFiles((current) => current.filter((document) => document.id !== id));
  }, []);

  const processDocuments = useCallback(
    async (documents?: UploadedDocument[]) => {
      const snapshot = documents ?? files;
      if (processingRef.current) return;
      const key = JSON.stringify([
        snapshot.map((doc) => [doc.id, doc.file.name, doc.file.size, doc.file.lastModified]),
        details.startMonth,
        details.periodMonths,
        details.splitYear,
        details.householdSize,
      ]);
      const pending = snapshot.filter(
        (doc) => doc.status === "waiting" && !extracted.current.has(doc.id),
      );
      if (!pending.length && key === compiledKey.current) return;
      processingRef.current = true;
      setProcessing(true);
      setProcessingError("");
      setReviewConfirmed(false);
      setDownloadConfirmed(false);
      let nextIndex = 0;

      const updateDocument = (id: string, update: Partial<UploadedDocument>) => {
        setFiles((current) =>
          current.map((document) => (document.id === id ? { ...document, ...update } : document)),
        );
      };

      const worker = async () => {
        while (nextIndex < pending.length) {
          const document = pending[nextIndex++];
          if (!document) continue;
          updateDocument(document.id, {
            status: "reading",
            attempts: document.attempts + 1,
            issues: [],
          });
          try {
            const result = await extractDocument(
              document.file,
              details,
              snapshot.indexOf(document),
            );
            if (!result.ok) throw new Error("Extraction failed");
            extracted.current.set(document.id, { ...result, fileId: document.id });
            updateDocument(document.id, {
              status: "done",
              docType: result.docType,
              periodCovered: result.periodCovered,
              issues: result.issues,
            });
          } catch {
            updateDocument(document.id, {
              status: "problem",
              issues: ["לא הצלחנו לקרוא את המסמך. נסו שוב או הזינו את הנתונים ידנית."],
            });
          }
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(MAX_CONCURRENT_EXTRACTIONS, pending.length) }, () =>
          worker(),
        ),
      );
      const records = snapshot.flatMap((doc) => {
        const record = extracted.current.get(doc.id);
        return record ? [record] : [];
      });
      try {
        const months = getAllMonths(details);
        const dated = filterReceiptsByDate(records, months);
        const categorized = categorizeRecords(dated.records);
        // The miscellaneous line is counted here, so those amounts are never sent on and counted twice.
        const forCompile = categorized.map((record) => ({
          ...record,
          items: record.items.filter((item) => item.lineKey !== MISC_LINE_KEY),
        }));
        const compiled = await compileReport(details, forCompile);
        const filled = fillFromStatements(
          {
            ...compiled.cells,
            [MISC_LINE_KEY]: sumLineByMonth(categorized, MISC_LINE_KEY, months),
          },
          categorized,
          months,
        );
        compiled.cells = filled.cells;
        compiled.flags = [...compiled.flags, ...filled.estimates];
        setOutOfPeriod(dated.outOfPeriod);
        setCells((current) => {
          const merged = { ...compiled.cells };
          for (const line of customLines)
            if (!ALL_LINES.some((row) => row.key === line.id))
              merged[line.id] = current[line.id] ?? {};
          for (const [line, amounts] of Object.entries(editedCells.current))
            merged[line] = { ...merged[line], ...amounts };
          return merged;
        });
        setDetails((current) => {
          const found = records.reduce<ExtractedProfile>(
            (profile, record) => ({ ...record.profile, ...profile }),
            {},
          );
          const total = (key: string) =>
            Object.values(compiled.cells[key] ?? {}).reduce((sum, value) => sum + value, 0);
          return {
            ...current,
            fullName: current.fullName || found.fullName || "",
            idNumber: current.idNumber || found.idNumber || "",
            address: current.address || found.address || "",
            phone: current.phone || found.phone || "",
            hasSpouse:
              current.hasSpouse || found.hasSpouse === true || total("income_salary_spouse") > 0,
            childrenCount: current.childrenCount || found.childrenCount || 0,
            childUnder3BothWorking:
              current.childUnder3BothWorking ||
              found.childUnder3BothWorking === true ||
              total("exp_childcare_under_3") > 0,
          };
        });
        setFlags(compiled.flags);
        setMissingMonths(compiled.missingMonths);
        compiledKey.current = key;
        setHasCompiled(true);
      } catch {
        setProcessingError(
          "לא הצלחנו לחבר את הנתונים לדו״ח. בדקו את החיבור ונסו שוב, או פנו לצוות באמצעות פרטי הקשר בתחתית העמוד.",
        );
      } finally {
        setProcessing(false);
        processingRef.current = false;
      }
    },
    [details, files, customLines],
  );

  const replaceAndProcess = useCallback(
    async (id: string, file: File) => {
      if (processingRef.current) return;
      if (
        files.some(
          (doc) =>
            doc.id !== id &&
            doc.file.name === file.name &&
            doc.file.size === file.size &&
            doc.file.lastModified === file.lastModified,
        )
      )
        return;
      extracted.current.delete(id);
      const updated = files.map((document) =>
        document.id === id ? { ...makeDocument(file), id } : document,
      );
      setFiles(updated);
      await processDocuments(updated);
    },
    [files, processDocuments],
  );

  const retryDocument = useCallback(
    async (id: string) => {
      if (processingRef.current) return;
      const updated = files.map((doc) =>
        doc.id === id && doc.status === "problem" ? { ...doc, status: "waiting" as const } : doc,
      );
      setFiles(updated);
      await processDocuments(updated);
    },
    [files, processDocuments],
  );

  const chooseManualEntry = useCallback(() => {
    const months = getAllMonths(details);
    const highlighted = [
      ...missingMonths.bank.map((month) => `income_salary_self:${month}`),
      ...missingMonths.creditCard.map((month) => `exp_food:${month}`),
      ...files
        .filter((document) => document.status === "problem")
        .flatMap((document) =>
          months.map(
            (month) =>
              `${document.docType === "payslip" ? "income_salary_self" : MISC_LINE_KEY}:${month}`,
          ),
        ),
    ];
    setManualCells(highlighted);
    setCurrentStep(5);
  }, [details, files, missingMonths]);

  const updateCell = useCallback((lineKey: string, month: string, value: string | number) => {
    const normalized = normalizeAmount(value);
    editedCells.current[lineKey] = { ...editedCells.current[lineKey], [month]: normalized };
    setCells((current) => ({
      ...current,
      [lineKey]: { ...current[lineKey], [month]: normalized },
    }));
    const cellId = `${lineKey}:${month}`;
    setManualCells((current) => (current.includes(cellId) ? current : [...current, cellId]));
    setReviewConfirmed(false);
    setDownloadConfirmed(false);
  }, []);

  const addCustomLine = useCallback(
    (section: ReportSection) => {
      const id = `custom_${section}_${crypto.randomUUID()}`;
      const line: CustomLine = {
        id,
        section,
        label: section === "income" ? "" : "הוצאה נוספת חריגה",
      };
      setCustomLines((current) => [...current, line]);
      const months = getAllMonths(details);
      setCells((current) => ({
        ...current,
        [id]: Object.fromEntries(months.map((month) => [month, 0])),
      }));
    },
    [details],
  );

  const updateCustomLabel = useCallback((id: string, label: string) => {
    setReviewConfirmed(false);
    setDownloadConfirmed(false);
    setCustomLines((current) =>
      current.map((line) => (line.id === id ? { ...line, label } : line)),
    );
  }, []);

  const resetAll = useCallback(() => {
    extracted.current.clear();
    compiledKey.current = "";
    editedCells.current = {};
    setDetails(INITIAL_DETAILS);
    setFiles([]);
    setCells({});
    setFlags([]);
    setMissingMonths({ bank: [], creditCard: [] });
    setOutOfPeriod([]);
    setCustomLines([{ id: "income_evacuee_grant", section: "income", label: "" }]);
    setManualCells([]);
    setCurrentStep(1);
    setProcessingError("");
    setHasCompiled(false);
    setReviewConfirmed(false);
    setDownloadConfirmed(false);
    setSignatureState(null);
    setSignedAt("");
  }, []);

  const value = useMemo<ReportContextValue>(
    () => ({
      details,
      files,
      cells,
      flags,
      missingMonths,
      outOfPeriod,
      customLines,
      manualCells,
      currentStep,
      processing,
      processingError,
      hasCompiled,
      reviewConfirmed,
      downloadConfirmed,
      signature,
      signedAt,
      setCurrentStep,
      updateDetails,
      addFiles,
      removeFile,
      processDocuments,
      replaceAndProcess,
      retryDocument,
      chooseManualEntry,
      updateCell,
      addCustomLine,
      updateCustomLabel,
      setReviewConfirmed,
      setDownloadConfirmed,
      setSignature,
      resetAll,
    }),
    [
      details,
      files,
      cells,
      flags,
      missingMonths,
      outOfPeriod,
      customLines,
      manualCells,
      currentStep,
      processing,
      processingError,
      hasCompiled,
      reviewConfirmed,
      downloadConfirmed,
      signature,
      signedAt,
      updateDetails,
      addFiles,
      removeFile,
      processDocuments,
      replaceAndProcess,
      retryDocument,
      chooseManualEntry,
      updateCell,
      addCustomLine,
      updateCustomLabel,
      setSignature,
      resetAll,
    ],
  );

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReport(): ReportContextValue {
  const context = useContext(ReportContext);
  if (!context) throw new Error("useReport must be used inside ReportProvider");
  return context;
}
