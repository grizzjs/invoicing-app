import Status from "../enum";

// Invoiced is not stored on the delivery receipt. A delivered receipt that is
// linked to an invoice is shown as Invoiced until the invoice is paid.
export const enrichStatus = (status: string, invoice?: { id: number } | null) =>
  status === Status.Delivered && invoice ? Status.Invoiced : status;

export function classifyStatus(status) {
  let variant: "info" | "error" | "warning" | "success" = "info";
  switch (status) {
    case "New":
      variant = "info";
      break;
    case "Shipped":
    case "Invoiced":
      variant = "warning";
      break;
    case "Paid":
      variant = "success";
      break;
    case "Delivered":
      variant = "success";
      break;
  }
  return variant;
}
