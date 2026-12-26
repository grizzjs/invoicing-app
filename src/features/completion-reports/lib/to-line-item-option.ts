import type { JobOrderLineItemDto } from "@/api/models";
import type { LineItemOption } from "../components/completion-report-form";

// Remaining quantity counts completions from every report except the one
// being edited, so its own quantities stay available to it.
const toLineItemOption = (
  lineItem: JobOrderLineItemDto,
  completionReportId?: number,
): LineItemOption => ({
  id: lineItem.id,
  name: lineItem.name,
  orderedQuantity: lineItem.quantity,
  remainingQuantity:
    lineItem.quantity -
    lineItem.completions
      .filter(
        (completion) => completion.completionReport?.id !== completionReportId,
      )
      .reduce((result, current) => result + current.quantity, 0),
  completionQuantity: 0,
});

export default toLineItemOption;
