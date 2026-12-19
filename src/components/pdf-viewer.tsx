import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPdfBlob } from "@/lib/pdf";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";

interface PdfViewerProps {
  url: string;
  title?: string;
  filename?: string;
  className?: string;
}

export function PdfViewer({
  url,
  title = "PDF Document",
  filename: _filename,
  className = "w-full h-screen",
}: PdfViewerProps) {
  const {
    data: blobUrl,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["pdf-blob", url],
    queryFn: async ({ signal }) => {
      const blob = await fetchPdfBlob(url, signal);
      return URL.createObjectURL(blob);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10,
  });

  // Revoke object URL when component unmounts or blobUrl changes
  useEffect(() => {
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  if (isLoading) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-muted/20 ${className}`}
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground font-medium">
          Loading PDF document...
        </p>
      </div>
    );
  }

  if (isError || !blobUrl) {
    const errorMessage =
      error instanceof Error ? error.message : "Failed to load PDF from server.";

    return (
      <div
        className={`flex flex-col items-center justify-center p-6 bg-muted/20 ${className}`}
      >
        <div className="bg-destructive/10 text-destructive p-3 rounded-full mb-3">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold mb-1">Failed to load PDF</h3>
        <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
          {errorMessage}
        </p>
        <Button
          onClick={() => refetch()}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <iframe
        src={`${blobUrl}#toolbar=1`}
        title={title}
        className="w-full h-full border-0"
      />
    </div>
  );
}

export default PdfViewer;
