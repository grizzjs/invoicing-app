import Status from "../enum";

// Invoiced is not stored on the completion report. A completed report that is
// linked to an invoice is shown as Invoiced until the invoice is paid.
export const enrichStatus = (status: string, invoice?: { id: number } | null) =>
  status === Status.Completed && invoice ? Status.Invoiced : status;

export function classifyStatus(status) {
  let variant: "info" | "error" | "warning" | "success" = "info";
  switch (status) {
    case "New":
      variant = "info";
      break;
    case "Invoiced":
      variant = "warning";
      break;
    case "Completed":
      variant = "success";
      break;
    case "Paid":
      variant = "success";
      break;
  }
  return variant;
}
