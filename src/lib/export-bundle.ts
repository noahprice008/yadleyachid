import JSZip from "jszip";

/** Packs several generated files into one ZIP, entirely in the browser. */
export async function zipFiles(entries: { name: string; blob: Blob }[]): Promise<Blob> {
  const zip = new JSZip();
  entries.forEach((entry) => zip.file(entry.name, entry.blob));
  return zip.generateAsync({ type: "blob" });
}
