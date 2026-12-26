import { useParams } from "@tanstack/react-router";
import { PdfViewer } from "@/components/pdf-viewer";

const ViewCompletionReportPDF = () => {
  const params = useParams({
    from: "/completion-reports_/$completionReportId/pdf",
  });

  return (
    <PdfViewer
      url={`/completion-reports/${params.completionReportId}/pdf`}
      title={`Completion Report #${params.completionReportId}`}
      filename={`completion-report-${params.completionReportId}.pdf`}
    />
  );
};

export default ViewCompletionReportPDF;
