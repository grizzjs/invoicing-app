import { type ColumnDef } from "@tanstack/react-table";

export type CompletionReportLineItem = {
  name: string;
  description: string;
  completed: number;
  ordered: number;
};

export const columns: ColumnDef<CompletionReportLineItem>[] = [
  {
    accessorKey: "name",
    header: "Item",
    cell: ({ row }) => {
      return (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-sm text-muted-foreground">
            {row.original.description}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "ordered",
    header: () => <div className="text-right">Ordered Quantity</div>,
    cell: ({ row }) => <div className="text-right">{row.original.ordered}</div>,
  },
  {
    accessorKey: "completed",
    header: () => <div className="text-right">Completed Quantity</div>,
    cell: ({ row }) => (
      <div className="text-right">{row.original.completed}</div>
    ),
  },
];
