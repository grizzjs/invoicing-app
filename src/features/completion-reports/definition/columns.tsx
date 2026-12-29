import { Badge } from "@/features/common/components/badge";
import { parseDateFromFormat } from "@/lib/parse-date";
import { Link } from "@tanstack/react-router";
import { type ColumnDef } from "@tanstack/react-table";
import entityToBadge from "../lib/entity-to-badge";

export type CompletionReports = {
  id: number;
  customer: string;
  createDate: string;
  jobOrderId: number;
  status: "New" | "Completed" | "Invoiced" | "Paid";
};

export const columns: ColumnDef<CompletionReports>[] = [
  {
    accessorKey: "id",
    header: "Number",
    cell: ({ row }) => {
      const id = row.original.id;
      return (
        <Link
          to="/completion-reports/$completionReportId"
          // @ts-expect-error -- idk why getting error but works
          params={{ completionReportId: `${id}` }}
        >
          {id}
        </Link>
      );
    },
    filterFn: (row, columnId, filterValue) => {
      return filterValue.includes(row.getValue(columnId));
    },
  },
  {
    accessorKey: "createDate",
    header: "Date Created",
    filterFn: (row, columnId, filterValue) => {
      const [start, end] = filterValue;
      const value = parseDateFromFormat("MMM d, yyyy", row.getValue(columnId));
      return value >= start && value <= end;
    },
    meta: {
      label: "Date",
      variant: "dateRange",
    },
    enableColumnFilter: true,
  },
  {
    accessorKey: "customer",
    header: "Customer",
  },
  {
    accessorKey: "jobOrderId",
    header: "JO Number",
  },
  {
    header: "Status",
    accessorKey: "status",
    filterFn: "arrIncludesSome",
    cell: ({ row }) => {
      const { variant, status } = entityToBadge({
        status: row.original.status,
      });
      return <Badge variant={variant} text={status} />;
    },
    meta: {
      label: "Status",
      variant: "multiSelect",
      options: [
        { label: "New", value: "New" },
        { label: "Completed", value: "Completed" },
        { label: "Invoiced", value: "Invoiced" },
        { label: "Paid", value: "Paid" },
      ],
    },
    enableColumnFilter: true,
  },
];
