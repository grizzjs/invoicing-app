import {
  getGetCompletionReportQueryKey,
  useUpdateCompletionReport,
} from "@/api/endpoints/completion-reports/completion-reports";
import { useGetJobOrder } from "@/api/endpoints/job-orders/job-orders";
import type { CompletionReportDto } from "@/api/models";
import { Button } from "@/components/ui/button";
import { HeaderActions } from "@/components/ui/header-actions";
import InvoiceDialog from "@/features/invoices/components/invoice-dialog";
import ConfirmDialog from "@/features/purchase-orders/components/confirm-dialog";
import isIn from "@/lib/is-in";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Pencil, Printer } from "lucide-react";
import { useState } from "react";
import Status from "../enum";

// Progress moves New -> Completed. Completed and later statuses have no next
// step, so the Update Progress button is hidden for them.
const nextStatuses: Partial<
  Record<CompletionReportDto["status"], CompletionReportDto["status"]>
> = {
  [Status.New]: Status.Completed,
};

type HeaderActionsGroupProps = {
  completionReport: CompletionReportDto;
};

export function HeaderActionsGroup({
  completionReport,
}: HeaderActionsGroupProps) {
  const { mutate: updateProgress, isPending: isUpdating } =
    useUpdateCompletionReport();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [creatingInvoice, setCreatingInvoice] = useState(false);

  // The completion report itself doesn't say whether it was invoiced, but the
  // completions listed on its job order's line items do.
  const { data: jobOrder } = useGetJobOrder(completionReport.jobOrder.id);
  const invoiced = jobOrder?.lineItems
    .flatMap((lineItem) => lineItem.completions)
    .find(
      (completion) => completion.completionReport?.id === completionReport.id,
    )?.completionReport.invoice;

  const nextStatus = nextStatuses[completionReport.status];

  const update = () =>
    updateProgress(
      { id: completionReport.id, data: { status: nextStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/completion-reports"] });
          queryClient.invalidateQueries({
            queryKey: getGetCompletionReportQueryKey(completionReport.id),
          });
          setConfirming(false);
        },
      },
    );

  return (
    <>
      <HeaderActions>
        {nextStatus && (
          <Button onClick={() => setConfirming(true)}>Update Progress</Button>
        )}
        {isIn([Status.Completed], completionReport.status) &&
          jobOrder &&
          !invoiced && (
            <Button variant="outline" onClick={() => setCreatingInvoice(true)}>
              Create Service Invoice
            </Button>
          )}
      </HeaderActions>
      <div className="h-5 w-px bg-gray-300" />
      <HeaderActions>
        {isIn([Status.New], completionReport.status) && (
          <Button variant="outline" asChild>
            <Link to={`edit`}>
              <Pencil /> Edit
            </Link>
          </Button>
        )}

        <Button variant="outline" asChild>
          <Link to={`pdf`} target="_blank">
            <Printer />
            Print
          </Link>
        </Button>
      </HeaderActions>

      <InvoiceDialog
        open={creatingInvoice}
        onOpenChange={setCreatingInvoice}
        completionReportId={completionReport.id}
      />

      {nextStatus && (
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Update Progress"
          description={`Update completion report #${completionReport.id} from ${completionReport.status} to ${nextStatus}?`}
          confirmLabel={`Mark as ${nextStatus}`}
          pendingLabel="Updating..."
          isPending={isUpdating}
          onConfirm={update}
        />
      )}
    </>
  );
}
