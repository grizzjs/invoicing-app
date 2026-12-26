import { useCreateCompletionReport } from "@/api/endpoints/completion-reports/completion-reports";
import { useGetCustomer } from "@/api/endpoints/customers/customers";
import { useGetJobOrder } from "@/api/endpoints/job-orders/job-orders";
import { Header } from "@/components/ui/header";
import { uploadFiles } from "@/features/common/lib/upload-files";
import { today } from "@/lib/date-utils";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import CompletionReportForm from "../components/completion-report-form";
import toLineItemOption from "../lib/to-line-item-option";

declare module "@tanstack/react-router" {
  interface HistoryState {
    customerId?: number;
    ids?: number[];
    jobOrderId?: number;
  }
}

export default function CreateCompletionReportPage() {
  const { customerId, ids, jobOrderId } = useRouterState({
    select: (s) =>
      s.location.state as unknown as {
        customerId: number;
        ids: number[];
        jobOrderId: number;
      },
  });

  const { data: customer, isLoading: isCustomerLoading } =
    useGetCustomer(customerId);
  const { data: jobOrder, isLoading: isJobOrderLoading } =
    useGetJobOrder(jobOrderId);

  const { mutate } = useCreateCompletionReport();

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (isCustomerLoading || isJobOrderLoading) return <div>"Loading..."</div>;

  const lineItemOptions = jobOrder.lineItems
    .map((lineItem) => toLineItemOption(lineItem))
    .filter((li) => li.remainingQuantity > 0);

  return (
    <main className="flex flex-1 flex-col overflow-auto gap-4">
      <Header title="Completion Reports" action="Create"></Header>

      <CompletionReportForm
        jobOrderId={jobOrderId}
        createDate={today()}
        lineItemOptions={lineItemOptions}
        cancelTo="/completion-reports"
        showNotes
        defaultValues={{
          customer: customer.name,
          address: customer.address,
          phoneNumber: customer.phoneNumber,
          email: customer.email,
          tin: customer.tin,
          notes: "",
          lineItems: lineItemOptions.filter((li) => ids.includes(li.id)),
        }}
        onSubmit={async (values, files) => {
          mutate(
            {
              data: {
                jobOrder: { id: jobOrderId },
                createDate: new Date().toISOString(),
                notes: values.notes,
                lineItems: values.lineItems.map((li) => ({
                  quantity: li.completionQuantity,
                  jobOrderLineItem: { id: li.id },
                })),
              },
            },
            {
              onSuccess: async (data) => {
                if (files.length > 0) {
                  await uploadFiles("completion-reports", data.id, files);
                }
                queryClient.invalidateQueries({
                  queryKey: ["/completion-reports"],
                });
                queryClient.invalidateQueries({ queryKey: ["/job-orders"] });
                navigate({ to: `/completion-reports/${data.id}` });
              },
            },
          );
        }}
      />
    </main>
  );
}
