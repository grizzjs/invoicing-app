import ViewCompletionReportPage from "@/features/completion-reports/pages/view-completion-report";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports/$completionReportId/")({
  component: ViewCompletionReportPage,
});
