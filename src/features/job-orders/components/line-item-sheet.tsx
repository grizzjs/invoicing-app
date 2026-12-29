import type { JobOrderLineItemDto } from "@/api/models";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { DetailProperty } from "@/components/ui/details-card";
import { Key } from "@/components/ui/key-pair/key";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import format from "@/lib/format-money";
import { ChevronRight } from "lucide-react";
import { prop } from "ramda";
import { columns as completionColumns } from "../definition/line-item-completions";
import { columns as invoiceColumns } from "../definition/line-item-invoices";

type LineItemSheetProp = {
  lineItem: JobOrderLineItemDto;
};

export function LineItemSheet({ lineItem }: LineItemSheetProp) {
  const completions = lineItem.completions.map((completion) => {
    return {
      quantity: completion.quantity,
      id: completion.completionReport.id,
      status: completion.completionReport.status,
      invoice: completion.completionReport.invoice,
    };
  });

  const invoices = lineItem.completions
    .map((completion) => {
      return {
        totalCost: completion.quantity * completion.jobOrderLineItem.unitPrice,
        id: completion.completionReport?.invoice?.id,
        status: completion.completionReport?.invoice?.status,
        dueInDays: completion.completionReport?.invoice?.dueInDays,
        createDate: completion.completionReport?.invoice?.createDate,
      };
    })
    .filter(prop("id"));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <ChevronRight size={15} />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-10 sm:w-10" showCloseButton={false}>
        <SheetHeader className="border border-b">
          <SheetTitle className="text-lg font-semibold">
            Order Item Details
          </SheetTitle>
        </SheetHeader>

        {/* Item Info */}
        <div className="flex flex-col px-6 gap-5">
          <DetailProperty
            header="Item"
            value={`${lineItem.name};${lineItem.description}`}
          />
          <div className="flex justify-between">
            <DetailProperty
              header="Unit Price"
              value={format(lineItem.unitPrice)}
            />
            <DetailProperty
              header="Quantity Ordered"
              value={format(lineItem.quantity)}
            />
          </div>
          <Separator />
          <Key>Completion Progress</Key>
          <DataTable
            columns={completionColumns}
            data={completions}
            enablePagination={false}
            defaultSorting={[{ id: "id", desc: true }]}
          />
          <Key>Invoice Progress</Key>
          <DataTable
            columns={invoiceColumns}
            data={invoices}
            enablePagination={false}
            defaultSorting={[{ id: "id", desc: true }]}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
