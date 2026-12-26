import ViewCompletionReportPDF from "@/features/completion-reports/pages/view-completion-report-pdf";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports_/$completionReportId/pdf")({
  component: ViewCompletionReportPDF,
});
