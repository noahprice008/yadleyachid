import { CAPTURE_MAX_EDGE_PX } from "@/config/app";

/**
 * Scales a phone photo or screenshot down in the browser so it reads quickly and stays under the
 * file-size limit. Returns the original file when it is already small or cannot be decoded.
 */
export async function prepareCapturedImage(
  file: File,
  label: string,
  maxEdge: number = CAPTURE_MAX_EDGE_PX,
): Promise<File> {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const rename = (blob: Blob, extension: string) =>
    new File([blob], `${label}-${stamp}.${extension}`, {
      type: blob.type || file.type,
    });
  const originalExtension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase() ?? "jpg";
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && /^image\/(jpeg|png|webp)$/.test(file.type)) {
      bitmap.close();
      return rename(file, originalExtension);
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return rename(file, originalExtension);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.88),
    );
    return blob ? rename(blob, "jpg") : rename(file, originalExtension);
  } catch {
    return rename(file, originalExtension);
  }
}
