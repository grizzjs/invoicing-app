import { Badge } from "@/features/common/components/badge";
import entityToBadge from "@/features/completion-reports/lib/entity-to-badge";
import { Link } from "@tanstack/react-router";
import { type ColumnDef } from "@tanstack/react-table";

export type LineItemCompletion = {
  id: number;
  status: "New" | "Completed" | "Invoiced" | "Paid";
  invoice?: { id: number } | null;
  quantity: number;
};

export const columns: ColumnDef<LineItemCompletion>[] = [
  {
    accessorKey: "id",
    header: "Completion Report No.",
    cell: ({ row }) => (
      <Link to={`/completion-reports/${row.original.id}`} className="underline">
        {row.original.id}
      </Link>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
    filterFn: "arrIncludesSome",
    cell: ({ row }) => {
      const { variant, status } = entityToBadge(row.original);
      return <Badge variant={variant} text={status} />;
    },
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
  },
];
