import EditCompletionReportPage from "@/features/completion-reports/pages/edit-completion-report";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports/$completionReportId/edit")({
  component: EditCompletionReportPage,
});
