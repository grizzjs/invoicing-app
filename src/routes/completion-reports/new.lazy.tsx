import CreateCompletionReportPage from "@/features/completion-reports/pages/create-completion-report";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports/new")({
  component: CreateCompletionReportPage,
});
