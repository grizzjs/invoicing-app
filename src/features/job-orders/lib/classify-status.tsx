import type { CompletionReportDto, JobOrderLineItemDto } from "@/api/models";
import Status from "../enum";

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
      variant = "warning";
      break;
    case "Completed":
      variant = "success";
      break;
  }
  return variant;
};
