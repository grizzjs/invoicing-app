import type { CompletionReportDto, JobOrderLineItemDto } from "@/api/models";
import { classifyStatus, enrichStatus } from "./classify-status";

const entityToBadge = (entity: {
  status?: string;
  lineItems?: JobOrderLineItemDto[];
  completionReports?: CompletionReportDto[];
}) => {
  return {
    status:
      enrichStatus(
        entity.status,
        entity.lineItems,
        entity.completionReports,
      ) ?? "",
    variant: classifyStatus(
      entity.status,
      entity.lineItems,
      entity.completionReports,
    ),
  };
};

export default entityToBadge;
