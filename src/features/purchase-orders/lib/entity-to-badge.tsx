import type { DeliveryReceiptDto, PurchaseOrderLineItemDto } from "@/api/models";
import { classifyStatus, enrichStatus } from "./classify-status";

const entityToBadge = (entity: {
  status?: string;
  lineItems?: PurchaseOrderLineItemDto[];
  deliveryReceipts?: DeliveryReceiptDto[];
}) => {
  return {
    status:
      enrichStatus(
        entity.status,
        entity.lineItems,
        entity.deliveryReceipts,
      ) ?? "",
    variant: classifyStatus(
      entity.status,
      entity.lineItems,
      entity.deliveryReceipts,
    ),
  };
};

export default entityToBadge;
