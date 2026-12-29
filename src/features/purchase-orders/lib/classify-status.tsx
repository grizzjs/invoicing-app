import {
  DeliveryReceiptDtoStatus,
  type DeliveryReceiptDto,
  type PurchaseOrderLineItemDto,
} from "@/api/models";
import { uniqBy } from "ramda";
import Status from "../enum";

// List responses carry receipts at the top level, while the single-order
// response only carries them on each line item's deliveries.
const receiptsOf = (
  lineItems?: PurchaseOrderLineItemDto[],
  deliveryReceipts?: DeliveryReceiptDto[],
) =>
  deliveryReceipts && deliveryReceipts.length > 0
    ? deliveryReceipts
    : uniqBy(
        (receipt) => receipt.id,
        (lineItems ?? [])
          .flatMap((li) => li.deliveries ?? [])
          .map((delivery) => delivery.deliveryReceipt)
          .filter(Boolean),
      );

const isFullyDelivered = (lineItems?: PurchaseOrderLineItemDto[]) =>
  !!lineItems &&
  lineItems.length > 0 &&
  lineItems.every(
    (li) =>
      (li.deliveries ?? []).reduce((res, d) => res + d.quantity, 0) >=
      li.quantity,
  );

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
    // Fully delivered and every receipt invoiced: only payment is left.
    const receipts = receiptsOf(lineItems, deliveryReceipts);
    if (
      isFullyDelivered(lineItems) &&
      receipts.length > 0 &&
      receipts.every((receipt) => receipt.invoice)
    ) {
      return receipts.every(
        (receipt) => receipt.status === DeliveryReceiptDtoStatus.Paid,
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
    case "Awaiting Payment":
      variant = "warning";
      break;
    case "Completed":
      variant = "success";
      break;
  }
  return variant;
};
