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
  const imageWidth = pageWidth - margin * 2;
  const imageHeight = (canvas.height * imageWidth) / canvas.width;
  let remaining = imageHeight;
  let position = margin;
  pdf.addImage(image, "JPEG", margin, position, imageWidth, imageHeight, undefined, "FAST");
  remaining -= pageHeight - margin * 2;
  while (remaining > 0) {
    position = remaining - imageHeight + margin;
    pdf.addPage();
    pdf.addImage(image, "JPEG", margin, position, imageWidth, imageHeight, undefined, "FAST");
    remaining -= pageHeight - margin * 2;
  }
  return pdf.output("blob");
}
