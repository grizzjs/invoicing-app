import {
  CompletionReportDtoStatus,
  type CompletionReportDto,
  type JobOrderLineItemDto,
} from "@/api/models";
import { uniqBy } from "ramda";
import Status from "../enum";

// List responses carry reports at the top level, while the single-order
// response only carries them on each line item's completions.
const reportsOf = (
  lineItems?: JobOrderLineItemDto[],
  completionReports?: CompletionReportDto[],
) =>
  completionReports && completionReports.length > 0
    ? completionReports
    : uniqBy(
        (report) => report.id,
        (lineItems ?? [])
          .flatMap((li) => li.completions ?? [])
          .map((completion) => completion.completionReport)
          .filter(Boolean),
      );

const isFullyCompleted = (lineItems?: JobOrderLineItemDto[]) =>
  !!lineItems &&
  lineItems.length > 0 &&
  lineItems.every(
    (li) =>
      (li.completions ?? []).reduce((res, c) => res + c.quantity, 0) >=
      li.quantity,
  );

export const enrichStatus = (
  status?: string,
  lineItems?: JobOrderLineItemDto[],
  completionReports?: CompletionReportDto[],
) => {
  if (
    status === Status.Draft ||
    status === Status.Finalized ||
    status === Status.Cancelled
  ) {
    return status;
  }

  const hasCompletions =
    (completionReports && completionReports.length > 0) ||
    (lineItems &&
      lineItems.some((li) => li.completions && li.completions.length > 0));

  if (hasCompletions && status === Status.Approved) {
    // Fully completed and every report invoiced: only payment is left.
    const reports = reportsOf(lineItems, completionReports);
    if (
      isFullyCompleted(lineItems) &&
      reports.length > 0 &&
      reports.every((report) => report.invoice)
    ) {
      return reports.every(
        (report) => report.status === CompletionReportDtoStatus.Paid,
      )
        ? Status.Completed
        : Status.AwaitingPayment;
    }
    return Status.Pending;
  }

  return status;
};

export const classifyStatus = (
  status?: string,
  lineItems?: JobOrderLineItemDto[],
  completionReports?: CompletionReportDto[],
) => {
  const enrichedStatus = enrichStatus(status, lineItems, completionReports);

  let variant: "info" | "error" | "warning" | "success" = "info";
  switch (enrichedStatus) {
    case "Cancelled":
      variant = "error";
      break;
    case "Pending":
    case "Awaiting Payment":
      variant = "warning";
      break;
    case "Completed":
      variant = "success";
      break;
  }
  return variant;
};
