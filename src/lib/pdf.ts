import { axiosInstance } from "@/api/mutator/custom-instance";

/**
 * Fetches a PDF as a Blob using the configured axiosInstance (with auth headers).
 */
export async function fetchPdfBlob(url: string, signal?: AbortSignal): Promise<Blob> {
  const response = await axiosInstance.get(url, {
    responseType: "blob",
    signal,
  });
  return new Blob([response.data], { type: "application/pdf" });
}

/**
 * Downloads a PDF from the given API endpoint URL.
 */
export async function downloadPdf(url: string, filename: string = "document.pdf"): Promise<void> {
  const blob = await fetchPdfBlob(url);
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(blobUrl);
}
