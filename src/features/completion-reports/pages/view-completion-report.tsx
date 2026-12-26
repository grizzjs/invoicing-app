import { useGetCompletionReport } from "@/api/endpoints/completion-reports/completion-reports";
import { useGetFiles } from "@/api/endpoints/s3/s3";
import { DataTable } from "@/components/ui/data-table/data-table";
import { DetailProperty, DetailsCard } from "@/components/ui/details-card";
import { Header } from "@/components/ui/header";
import { ProgressSummary } from "@/components/ui/progress-summary";
import AttachmentsDialog from "@/features/common/components/attachments-dialog";
import { CustomerCard } from "@/features/customers/components/customer-card.component";
import { formatDate } from "@/lib/format-date";
import { Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { HeaderActionsGroup } from "../components/header-actions-group";
import StatesTimeline from "../components/states-timeline";
import { columns } from "../definition/line-items";
import entityToBadge from "../lib/entity-to-badge";

export default function ViewCompletionReportPage() {
  const params = useParams({
    from: "/completion-reports/$completionReportId/",
  });
  const {
    data: completionReport,
    isLoading,
    isError,
  } = useGetCompletionReport(params.completionReportId);

  const { data: files = [] } = useGetFiles(
    "completion-reports",
    params.completionReportId,
  );
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Error...</p>;

  const entity = {
    id: completionReport.id,
  };

  const badge = entityToBadge(completionReport);

  const lineItems =
    completionReport?.lineItems?.map((lineItem) => {
      return {
        name: lineItem.jobOrderLineItem.name,
        description: lineItem.jobOrderLineItem.description,
        ordered: lineItem.jobOrderLineItem.quantity,
        completed: lineItem.quantity,
      };
    }) || [];

  return (
    <main className="flex flex-1 flex-col overflow-auto gap-4">
      <Header title="Completion Reports" entity={entity} badge={badge}>
        <HeaderActionsGroup completionReport={completionReport} />
      </Header>

      <div className="grid grid-cols-3 gap-3 px-6">
        <div className="grid col-span-2 gap-3">
          <DetailsCard details="Details">
            <DetailProperty
              header="Date Created"
              value={formatDate(completionReport.createDate)}
            />
            <DetailProperty header="Job Order Number">
              <Link to={`/job-orders/${completionReport.jobOrder.id}`}>
                <span className="underline">{completionReport.jobOrder.id}</span>
              </Link>
            </DetailProperty>
            <DetailProperty
              header="Notes"
              value={completionReport.notes || "-"}
            />
            <DetailProperty header="Attachment">
              <button
                type="button"
                onClick={() => setAttachmentsOpen(true)}
                className="text-sm text-gray-800 underline underline-offset-2 hover:text-gray-600 transition"
              >
                {files.length === 0
                  ? "No files"
                  : `${files.length} ${files.length === 1 ? "File" : "Files"}`}
              </button>
            </DetailProperty>
          </DetailsCard>
          <CustomerCard customer={completionReport.jobOrder.customer} />
        </div>

        <ProgressSummary title="Completion Progress">
          <StatesTimeline completionReport={completionReport} />
        </ProgressSummary>
        <div className="col-span-3">
          <DataTable
            data={lineItems}
            columns={columns}
            enableSearch={true}
            defaultSorting={[{ id: "name", desc: false }]}
          />
        </div>
      </div>

      <AttachmentsDialog
        open={attachmentsOpen}
        onOpenChange={setAttachmentsOpen}
        resource="completion-reports"
        resourceId={completionReport.id}
        files={files}
      />
    </main>
  );
}
