import { DataTable } from "@/components/ui/data-table/data-table";
import { columns } from "../definition/columns";

import { useGetCompletionReports } from "@/api/endpoints/completion-reports/completion-reports";
import type { CompletionReportDto } from "@/api/models";
import { Header } from "@/components/ui/header";
import { StatCard } from "@/components/ui/stat-card";
import { formatDateFromISO } from "@/lib/format-date";
import { getRouteApi } from "@tanstack/react-router";
import { countBy } from "ramda";
import { HeaderActionsGroup } from "../components/list-header-actions-group";
import type { CompletionReports } from "../definition/columns";
import { enrichStatus } from "../lib/classify-status";

const routeApi = getRouteApi("/completion-reports");

export default function ListCompletionReportsPage() {
  const { data: completionReports, isLoading } = useGetCompletionReports(
    {},
    { query: { staleTime: 10000 } },
  );

  const { ids } = routeApi.useSearch();

  if (isLoading) return <p>Loading...</p>;

  const formattedCompletionReports = completionReports.map(
    ({ id, createDate, status, jobOrder, invoice }) => ({
      id,
      status: enrichStatus(status, invoice) as CompletionReports["status"],
      createDate: formatDateFromISO(createDate),
      customer: jobOrder.customer.name,
      jobOrderId: jobOrder.id,
    }),
  );

  const statesCount = {
    New: 0,
    Completed: 0,
    ...countBy((c: CompletionReportDto) => c.status)(completionReports),
  };

  let initialState = {
    id: "status",
    value: ["New"],
  };

  if (ids)
    initialState = {
      id: "id",
      value: ids,
    };

  return (
    <main className="flex flex-1 flex-col overflow-auto">
      {/* Header */}

      <Header title="Completion Reports">
        <HeaderActionsGroup />
      </Header>

      <div className="flex flex-col pt-6 pr-6 pb-10 pl-6 gap-10">
        <div className="grid grid-cols-3 gap-6">
          <StatCard
            label="Total Open Reports"
            value={statesCount["New"]}
          />
          <StatCard label="Pending Completion" value={statesCount["New"]} />
          <StatCard label="Completed" value={statesCount["Completed"]} />
        </div>
        <DataTable
          columns={columns}
          data={formattedCompletionReports}
          enableSearch={true}
          initialState={initialState}
          defaultSorting={[{ id: "id", desc: true }]}
        />
      </div>
    </main>
  );
}
