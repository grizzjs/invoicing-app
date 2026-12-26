import ListCompletionReportsPage from "@/features/completion-reports/pages/list-completion-reports";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports/")({
  component: ListCompletionReportsPage,
});
