import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

export async function generatePdfReport(element: HTMLDivElement): Promise<Blob> {
  await document.fonts.ready;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
  });
  const image = canvas.toDataURL("image/jpeg", 0.97);
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4", compress: true });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  // Always one A4 page: scale the whole sheet to fit inside the margins, keeping its proportions.
  const scale = Math.min(
    (pageWidth - margin * 2) / canvas.width,
    (pageHeight - margin * 2) / canvas.height,
  );
  const imageWidth = canvas.width * scale;
  const imageHeight = canvas.height * scale;
  pdf.addImage(
    image,
    "JPEG",
    (pageWidth - imageWidth) / 2,
    margin,
    imageWidth,
    imageHeight,
    undefined,
    "FAST",
  );
  return pdf.output("blob");
}
