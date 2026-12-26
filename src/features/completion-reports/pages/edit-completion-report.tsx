import {
  getGetCompletionReportQueryKey,
  getGetCompletionReportsQueryKey,
  useGetCompletionReport,
} from "@/api/endpoints/completion-reports/completion-reports";
import {
  getGetJobOrderQueryKey,
  useGetJobOrder,
} from "@/api/endpoints/job-orders/job-orders";
import {
  createCompletionReportLineItem,
  deleteCompletionReportLineItem,
  updateCompletionReportLineItem,
} from "@/api/endpoints/line-items/line-items";
import { useGetFiles } from "@/api/endpoints/s3/s3";
import { Header } from "@/components/ui/header";
import { uploadFiles } from "@/features/common/lib/upload-files";
import isIn from "@/lib/is-in";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import CompletionReportForm, {
  type CompletionReportFormValues,
} from "../components/completion-report-form";
import Status from "../enum";
import entityToBadge from "../lib/entity-to-badge";
import toLineItemOption from "../lib/to-line-item-option";

export default function EditCompletionReportPage() {
  const params = useParams({
    from: "/completion-reports/$completionReportId/edit",
  });
  const {
    data: completionReport,
    isLoading: isCompletionReportLoading,
    isError: isCompletionReportError,
  } = useGetCompletionReport(params.completionReportId);
  // The completion report's job order comes without line items, so they are
  // fetched from the job order itself.
  const jobOrderId = completionReport?.jobOrder.id;
  const {
    data: jobOrder,
    isLoading: isJobOrderLoading,
    isError: isJobOrderError,
  } = useGetJobOrder(jobOrderId, {
    query: { enabled: !!jobOrderId },
  });

  const { data: existingFiles = [] } = useGetFiles(
    "completion-reports",
    params.completionReportId,
  );

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (isCompletionReportLoading || isJobOrderLoading || !jobOrder)
    return <p>Loading...</p>;
  if (isCompletionReportError || isJobOrderError) return <p>Error...</p>;

  const viewPath = `/completion-reports/${completionReport.id}`;
  const { customer } = completionReport.jobOrder;

  const lineItemOptions = jobOrder.lineItems
    .map((lineItem) => toLineItemOption(lineItem, completionReport.id))
    .filter((li) => li.remainingQuantity > 0);

  // Rows are matched to the completion report's line items by job order line
  // item: removed rows are deleted, existing rows updated and new rows
  // created.
  const save = async (
    { lineItems }: CompletionReportFormValues,
    files: File[],
  ) => {
    const keptIds = lineItems.map((lineItem) => lineItem.id);
    await Promise.all([
      ...completionReport.lineItems
        .filter((lineItem) => !keptIds.includes(lineItem.jobOrderLineItem.id))
        .map((lineItem) =>
          deleteCompletionReportLineItem(completionReport.id, lineItem.id),
        ),
      ...lineItems.map(({ id, completionQuantity }) => {
        const existing = completionReport.lineItems.find(
          (lineItem) => lineItem.jobOrderLineItem.id === id,
        );
        return existing
          ? updateCompletionReportLineItem(completionReport.id, existing.id, {
              quantity: completionQuantity,
            })
          : createCompletionReportLineItem(completionReport.id, {
              quantity: completionQuantity,
              jobOrderLineItem: { id },
            });
      }),
    ]);
    if (files.length > 0) {
      await uploadFiles("completion-reports", completionReport.id, files);
    }
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getGetCompletionReportQueryKey(completionReport.id),
      }),
      queryClient.invalidateQueries({
        queryKey: getGetCompletionReportsQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getGetJobOrderQueryKey(jobOrder.id),
      }),
    ]);
    navigate({ to: viewPath });
  };

  return (
    <main className="flex flex-1 flex-col overflow-auto gap-4">
      <Header
        title="Completion Reports"
        entity={{ id: completionReport.id }}
        action="Edit"
        badge={entityToBadge(completionReport)}
      />

      {isIn([Status.New], completionReport.status) ? (
        <CompletionReportForm
          jobOrderId={jobOrder.id}
          createDate={completionReport.createDate}
          lineItemOptions={lineItemOptions}
          cancelTo={viewPath}
          existingFiles={existingFiles}
          defaultValues={{
            customer: customer.name,
            address: customer.address,
            phoneNumber: customer.phoneNumber,
            email: customer.email,
            tin: customer.tin,
            notes: completionReport.notes ?? "",
            lineItems: completionReport.lineItems.map((lineItem) => {
              const option = lineItemOptions.find(
                (li) => li.id === lineItem.jobOrderLineItem.id,
              );
              return {
                id: lineItem.jobOrderLineItem.id,
                orderedQuantity: lineItem.jobOrderLineItem.quantity,
                remainingQuantity: option?.remainingQuantity ?? 0,
                completionQuantity: lineItem.quantity,
              };
            }),
          }}
          onSubmit={save}
        />
      ) : (
        <p className="px-6">Only new completion reports can be edited.</p>
      )}
    </main>
  );
}
