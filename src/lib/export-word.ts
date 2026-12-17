import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import {
  getGroupedRows,
  getHebrewMonth,
  getMonthSectionTotal,
  getMonthlyBalance,
  getAllMonths,
  getReportPeriodLabel,
  getRowTotal,
  normalizeAmount,
} from "@/lib/report";
import type { CustomLine, ReportDetails, ReportSection } from "@/lib/types";

interface WordInput {
  details: ReportDetails;
  cells: Record<string, Record<string, number>>;
  customLines: CustomLine[];
  signature?: string | null;
  signedAt?: string;
  demo?: boolean;
  /** Months of this report; defaults to the whole period. */
  months?: string[];
}

// A4 portrait with 1 cm margins. All widths are in twips (1/20 pt).
const PAGE_WIDTH = 11906;
const PAGE_HEIGHT = 16838;
const MARGIN = 567;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FONT = "Arial";
const TABLE_SIZE = 16; // 8 pt
const BORDER = { style: BorderStyle.SINGLE, size: 2, color: "B8C4D4" } as const;
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const DECLARATION =
  'הצהרת היחיד/ה: אני מצהיר/ה בזאת כי כל הפרטים הרשומים לעיל הם נכונים, ידוע לי כי אני מחויב למסור מידע מלא ומהימן וכי מסירת מידע חלקי או כוזב עלולה להוות עבירה פלילית בהתאם להוראות סעיף 346 לחוק חדלות פירעון ושיקום כלכלי התשע"ח-2018.';

function paragraph(
  text: string,
  options: { bold?: boolean; center?: boolean; size?: number; after?: number } = {},
): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: options.center ? AlignmentType.CENTER : AlignmentType.START,
    spacing: { before: 0, after: options.after ?? 60 },
    children: [
      new TextRun({
        text,
        bold: options.bold ?? false,
        font: FONT,
        size: options.size ?? 17,
        rightToLeft: true,
      }),
    ],
  });
}

function cell(
  text: string,
  width: number,
  options: { bold?: boolean; fill?: string; align?: "start" | "center"; rowSpan?: number } = {},
): TableCell {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders: BORDERS,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 20, bottom: 20, left: 40, right: 40 },
    ...(options.fill
      ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: options.fill } }
      : {}),
    ...(options.rowSpan ? { rowSpan: options.rowSpan } : {}),
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: options.align === "start" ? AlignmentType.START : AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text,
            bold: options.bold ?? false,
            font: FONT,
            size: TABLE_SIZE,
            rightToLeft: true,
          }),
        ],
      }),
    ],
  });
}

function money(value: number): string {
  return new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 }).format(
    normalizeAmount(value),
  );
}

function reportTable(section: ReportSection, input: WordInput, months: string[]): Table {
  const categoryWidth = 1150;
  const totalWidth = 1000;
  const labelWidth = 3300;
  const monthWidth = Math.floor(
    (CONTENT_WIDTH - categoryWidth - labelWidth - totalWidth) / months.length,
  );
  const columnWidths = [categoryWidth, labelWidth, ...months.map(() => monthWidth), totalWidth];
  const spanWidth = categoryWidth + labelWidth;
  const header = new TableRow({
    tableHeader: true,
    children: [
      cell("קטגוריה", categoryWidth, { bold: true, fill: "DCEBFA", align: "start" }),
      cell(section === "income" ? "סוג ההכנסה" : "סוג ההוצאה", labelWidth, {
        bold: true,
        fill: "DCEBFA",
        align: "start",
      }),
      ...months.map((month) =>
        cell(`${getHebrewMonth(month)} ${month.split("-")[0]}`, monthWidth, {
          bold: true,
          fill: "DCEBFA",
        }),
      ),
      cell("סה״כ", totalWidth, { bold: true, fill: "DCEBFA" }),
    ],
  });
  const rows: TableRow[] = [header];
  getGroupedRows(section, input.customLines, input.details.householdSize)
    .filter((group) => group.rows.length > 0)
    .forEach((group) => {
      group.rows.forEach((row, index) => {
        rows.push(
          new TableRow({
            cantSplit: true,
            children: [
              ...(index === 0
                ? [
                    cell(group.label, categoryWidth, {
                      bold: true,
                      fill: "F1F6FC",
                      align: "start",
                      rowSpan: group.rows.length,
                    }),
                  ]
                : []),
              cell(row.label, labelWidth, { align: "start" }),
              ...months.map((month) => cell(money(input.cells[row.key]?.[month] ?? 0), monthWidth)),
              cell(money(getRowTotal(input.cells, row.key, months)), totalWidth, { bold: true }),
            ],
          }),
        );
      });
    });
  const monthTotals = months.map((month) =>
    getMonthSectionTotal(input.cells, input.customLines, section, month),
  );
  rows.push(
    new TableRow({
      cantSplit: true,
      children: [
        cell(section === "income" ? "סה״כ הכנסות" : "סה״כ הוצאות", spanWidth, {
          bold: true,
          fill: "DCEBFA",
          align: "start",
        }),
        ...monthTotals.map((total) =>
          cell(money(total), monthWidth, { bold: true, fill: "DCEBFA" }),
        ),
        cell(money(monthTotals.reduce((sum, value) => sum + value, 0)), totalWidth, {
          bold: true,
          fill: "DCEBFA",
        }),
      ],
    }),
  );
  if (section === "expense") {
    const balances = months.map((month) =>
      getMonthlyBalance(input.cells, input.customLines, month),
    );
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          cell("הפרש חודשי (הכנסות פחות הוצאות)", spanWidth, {
            bold: true,
            fill: "EEF1F5",
            align: "start",
          }),
          ...balances.map((value) =>
            cell(money(value), monthWidth, { bold: true, fill: "EEF1F5" }),
          ),
          cell(money(balances.reduce((sum, value) => sum + value, 0)), totalWidth, {
            bold: true,
            fill: "EEF1F5",
          }),
        ],
      }),
    );
  }
  return new Table({
    visuallyRightToLeft: true,
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths,
    rows,
  });
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function generateWordReport(input: WordInput): Promise<Blob> {
  const months = input.months ?? getAllMonths(input.details);
  const signatureRun = input.signature
    ? new ImageRun({
        type: "png",
        data: dataUrlToBytes(input.signature),
        transformation: { width: 120, height: 42 },
      })
    : null;
  const children = [
    ...(input.demo
      ? [paragraph("נתוני הדגמה בלבד - אין להגיש מסמך זה", { bold: true, center: true })]
      : []),
    paragraph(`דו״ח על הכנסות והוצאות לחודשים ${getReportPeriodLabel(months)}`, {
      bold: true,
      center: true,
      size: 26,
      after: 80,
    }),
    paragraph(
      `בעניין היחיד: ${input.details.fullName || "—"}    |    ת.ז. ${input.details.idNumber || "0"}    |    מספר תיק ממונה: ${input.details.trusteeFileNumber || "0"}    |    תיק חדל״פ: ${input.details.insolvencyFileNumber || "-"}`,
      { after: 80 },
    ),
    paragraph("הכנסות התא המשפחתי", { bold: true, after: 30 }),
    reportTable("income", input, months),
    paragraph("", { after: 40 }),
    paragraph("הוצאות התא המשפחתי", { bold: true, after: 30 }),
    reportTable("expense", input, months),
    paragraph("", { after: 40 }),
    paragraph(
      `כתובת עדכנית של היחיד/ה: ${input.details.address || "—"}        מספר טלפון: ${input.details.phone || "—"}`,
      { size: 16, after: 40 },
    ),
    paragraph(DECLARATION, { size: 15, after: 60 }),
    new Paragraph({
      bidirectional: true,
      spacing: { before: 40, after: 0 },
      children: [
        new TextRun({
          text: `תאריך ${input.signedAt || "__________"}                          חתימת היחיד/ה `,
          font: FONT,
          size: 16,
          rightToLeft: true,
        }),
        ...(signatureRun
          ? [signatureRun]
          : [new TextRun({ text: "__________________", font: FONT, size: 16 })]),
      ],
    }),
  ];
  const document = new Document({
    styles: { default: { document: { run: { font: FONT, size: 17 } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_WIDTH, height: PAGE_HEIGHT },
            margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
          },
        },
        children,
      },
    ],
  });
  return Packer.toBlob(document);
}
