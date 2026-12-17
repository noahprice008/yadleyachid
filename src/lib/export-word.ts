import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import {
  EXPENSE_LINES,
  getPeriodMonths,
  getReportPeriodLabel,
  getRowTotal,
  getSectionTotal,
  INCOME_LINES,
  normalizeAmount,
  ONE_TIME_KEY,
  type ReportLine,
} from "@/lib/report";
import type { CustomLine, ReportDetails, ReportSection } from "@/lib/types";

interface WordInput {
  details: ReportDetails;
  cells: Record<string, Record<string, number>>;
  customLines: CustomLine[];
}

function paragraph(text: string, bold = false, center = false): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: center ? AlignmentType.CENTER : AlignmentType.START,
    spacing: { after: 100 },
    children: [new TextRun({ text, bold, font: "Arial", size: 20 })],
  });
}

function cell(text: string, bold = false): TableCell {
  return new TableCell({
    width: { size: 100, type: WidthType.AUTO },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: "B8C4D4" },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "B8C4D4" },
      left: { style: BorderStyle.SINGLE, size: 1, color: "B8C4D4" },
      right: { style: BorderStyle.SINGLE, size: 1, color: "B8C4D4" },
    },
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text, bold, font: "Arial", size: 16 })],
      }),
    ],
  });
}

function reportTable(
  title: string,
  lines: ReportLine[],
  section: ReportSection,
  input: WordInput,
  months: string[],
): Table[] {
  const custom = input.customLines
    .filter((line) => line.section === section)
    .map((line) => ({ key: line.id, label: line.label, section }));
  const allLines = [...lines, ...custom];
  const headers = [
    section === "income" ? "סוג ההכנסה" : "סוג ההוצאה",
    ...months.map((month) => getReportPeriodLabel([month])),
    "חד פעמי",
    "סה״כ שורה",
  ];
  const rows = [
    new TableRow({ tableHeader: true, children: headers.map((header) => cell(header, true)) }),
  ];
  allLines.forEach((line) => {
    const label =
      line.key === "exp_food"
        ? `${line.label}, למספר נפשות ${input.details.householdSize}`
        : line.label;
    rows.push(
      new TableRow({
        children: [
          cell(label),
          ...[...months, ONE_TIME_KEY].map((month) =>
            cell(String(normalizeAmount(input.cells[line.key]?.[month]))),
          ),
          cell(String(getRowTotal(input.cells, line.key, months)), true),
        ],
      }),
    );
  });
  const totalCells = [
    section === "income" ? "סה״כ הכנסות" : "סה״כ הוצאות",
    ...[...months, ONE_TIME_KEY].map((month) =>
      String(
        allLines.reduce((sum, line) => sum + normalizeAmount(input.cells[line.key]?.[month]), 0),
      ),
    ),
    String(getSectionTotal(input.cells, lines, input.customLines, section, months)),
  ];
  rows.push(new TableRow({ children: totalCells.map((value) => cell(value, true)) }));
  return [
    new Table({
      visuallyRightToLeft: true,
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows,
    }),
  ];
}

export async function generateWordReport(input: WordInput): Promise<Blob> {
  const months = getPeriodMonths(input.details.startMonth, input.details.periodMonths);
  const children = [
    paragraph(`דו״ח על הכנסות והוצאות לחודשים ${getReportPeriodLabel(months)}`, true, true),
    paragraph(`בעניין היחיד: ${input.details.fullName}`),
    paragraph(
      `ת.ז. ${input.details.idNumber} | מספר תיק ממונה: ${input.details.trusteeFileNumber} | תיק חדל״פ: ${input.details.insolvencyFileNumber || "-"}`,
    ),
    paragraph("טבלה 1: הכנסות התא המשפחתי", true),
    ...reportTable("הכנסות", INCOME_LINES, "income", input, months),
    paragraph(""),
    paragraph("טבלה 2: הוצאות התא המשפחתי", true),
    ...reportTable("הוצאות", EXPENSE_LINES, "expense", input, months),
    paragraph(""),
    paragraph(`כתובת עדכנית של היחיד/ה: ${input.details.address}`),
    paragraph(`מספר טלפון: ${input.details.phone}`),
    paragraph(
      'הצהרת היחיד/ה: אני מצהיר/ה בזאת כי כל הפרטים הרשומים לעיל הם נכונים, ידוע לי כי אני מחויב למסור מידע מלא ומהימן וכי מסירת מידע חלקי או כוזב עלולה להוות עבירה פלילית בהתאם להוראות סעיף 346 לחוק חדלות פירעון ושיקום כלכלי התשע"ח-2018.',
    ),
    paragraph("תאריך __________                                      חתימת היחיד/ה __________"),
  ];
  const document = new Document({
    styles: { default: { document: { run: { font: "Arial", size: 20 } } } },
    sections: [
      {
        properties: { page: { margin: { top: 500, right: 500, bottom: 500, left: 500 } } },
        children,
      },
    ],
  });
  return Packer.toBlob(document);
}
