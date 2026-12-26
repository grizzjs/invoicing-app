import type { DeliveryReceiptDto, PurchaseOrderLineItemDto } from "@/api/models";
import Status from "../enum";

export const enrichStatus = (
  status?: string,
  lineItems?: PurchaseOrderLineItemDto[],
  deliveryReceipts?: DeliveryReceiptDto[],
) => {
  if (
    status === Status.Draft ||
    status === Status.Finalized ||
    status === Status.Cancelled
  ) {
    return status;
  }

  const hasDeliveries =
    (deliveryReceipts && deliveryReceipts.length > 0) ||
    (lineItems &&
      lineItems.some((li) => li.deliveries && li.deliveries.length > 0));

  if (hasDeliveries && status === Status.Approved) {
    return Status.Pending;
  }

  return status;
};

export const classifyStatus = (
  status?: string,
  lineItems?: PurchaseOrderLineItemDto[],
  deliveryReceipts?: DeliveryReceiptDto[],
) => {
  const enrichedStatus = enrichStatus(status, lineItems, deliveryReceipts);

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
