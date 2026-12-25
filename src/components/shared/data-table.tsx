import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBanner } from "@/components/shared/status-banner";
import { cn } from "@/lib/utils";

/**
 * Canonical generic typed data table (Constitution §3: one shared table for
 * every module — dashboard, admin, exam history — no per-module copies).
 */
export interface DataTableColumn<T> {
  /** Stable column key. */
  key: string;
  /** Header cell content. */
  header: React.ReactNode;
  /** Optional custom cell renderer; defaults to printing the row field. */
  render?: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  columns: Array<DataTableColumn<T>>;
  rows: readonly T[];
  /** Stable React key extractor. */
  keyOf: (row: T, index: number) => string;
  caption?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  keyOf,
  caption,
  emptyTitle,
  emptyMessage,
  className,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return <StatusBanner state="empty" title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <div className={cn("w-full overflow-x-auto rounded-xl border border-border", className)}>
      <Table>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key} className={column.headerClassName}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={keyOf(row, index)}>
              {columns.map((column) => (
                <TableCell key={column.key} className={column.className}>
                  {column.render ? column.render(row) : String((row as Record<string, unknown>)[column.key] ?? "")}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
