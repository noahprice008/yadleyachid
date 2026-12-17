import { PDFDocument, StandardFonts } from "pdf-lib";
import { shouldIncludeSupportingDocument } from "@/lib/report";
import type { ReportLength, UploadedDocument } from "@/lib/types";

function ascii(value: string): string {
  return value.replace(/[^\x20-\x7E]/g, "?").slice(0, 80);
}

async function webpToPng(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Image conversion failed"))),
      "image/png",
    ),
  );
  return new Uint8Array(await blob.arrayBuffer());
}

export async function generateSupportingPacket(
  documents: UploadedDocument[],
  periodMonths: ReportLength,
  /** Year-split mode: only documents covering these months (or with no detected period). */
  months?: string[],
): Promise<Blob> {
  const included = documents.filter(
    (document) =>
      shouldIncludeSupportingDocument(document.docType, periodMonths, document.status) &&
      (!months ||
        document.periodCovered.length === 0 ||
        document.periodCovered.some((month) => months.includes(month))),
  );
  const output = await PDFDocument.create();
  const font = await output.embedFont(StandardFonts.Helvetica);
  const bold = await output.embedFont(StandardFonts.HelveticaBold);
  const indexPage = output.addPage([595, 842]);
  indexPage.drawText("Supporting documents", { x: 52, y: 770, size: 24, font: bold });
  indexPage.drawText(`Report period: ${periodMonths} months`, { x: 52, y: 735, size: 12, font });
  included.forEach((document, index) =>
    indexPage.drawText(
      `${index + 1}. ${ascii(document.file.name)} (${document.docType ?? "other"})`,
      { x: 52, y: 690 - index * 24, size: 10, font },
    ),
  );

  for (const [index, document] of included.entries()) {
    const separator = output.addPage([595, 842]);
    separator.drawText(`Document ${index + 1}`, { x: 52, y: 750, size: 24, font: bold });
    separator.drawText(ascii(document.file.name), { x: 52, y: 710, size: 14, font });
    separator.drawText(`Type: ${document.docType ?? "other"}`, { x: 52, y: 680, size: 11, font });
    const bytes = await document.file.arrayBuffer();
    if (document.file.type === "application/pdf" || /\.pdf$/i.test(document.file.name)) {
      const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = await output.copyPages(source, source.getPageIndices());
      pages.forEach((page) => output.addPage(page));
    } else {
      const image =
        document.file.type === "image/png"
          ? await output.embedPng(bytes)
          : document.file.type === "image/webp"
            ? await output.embedPng(await webpToPng(document.file))
            : await output.embedJpg(bytes);
      const maxWidth = 500;
      const maxHeight = 700;
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
      const page = output.addPage([595, 842]);
      page.drawImage(image, {
        x: (595 - image.width * scale) / 2,
        y: (842 - image.height * scale) / 2,
        width: image.width * scale,
        height: image.height * scale,
      });
    }
  }
  const saved = await output.save();
  const copy = new Uint8Array(saved);
  return new Blob([copy.buffer], { type: "application/pdf" });
}
