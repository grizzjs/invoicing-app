import { Sidebar } from "@/features/common/pages/Sidebar";
import CompletionReportsPage from "@/features/completion-reports/pages";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/completion-reports")({
  component: () => {
    return (
      <div className="flex h-screen w-screen overflow-hidden">
        <div className="">
          <Sidebar />
        </div>
        <div className="flex flex-col flex-1 overflow-hidden">
          <CompletionReportsPage />
        </div>
      </div>
    );
  },
});
