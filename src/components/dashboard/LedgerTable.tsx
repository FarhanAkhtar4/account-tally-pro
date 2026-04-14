// AccountTally Pro - Ledger Table Component
// Sortable, filterable, paginated transaction ledger

'use client';

import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUp,
  ArrowDown,
  Search,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { Transaction } from '@/types';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { useSettings } from '@/store/appStore';
import { cn } from '@/lib/utils';

interface LedgerTableProps {
  transactions: Transaction[];
}

const columnHelper = createColumnHelper<Transaction>();

export function LedgerTable({ transactions }: LedgerTableProps) {
  const settings = useSettings();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Define columns
  const columns = useMemo(
    () => [
      columnHelper.accessor('date', {
        header: 'Date',
        cell: (info) => formatDate(info.getValue(), settings.dateFormat),
        sortingFn: 'datetime',
      }),
      columnHelper.accessor('account', {
        header: 'Account',
        cell: (info) => (
          <span className="font-medium">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: (info) => (
          <span className="max-w-[200px] truncate block" title={info.getValue()}>
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('category', {
        header: 'Category',
        cell: (info) => (
          <Badge variant="outline" className="whitespace-nowrap">
            {info.getValue()}
          </Badge>
        ),
        filterFn: 'includesString',
      }),
      columnHelper.accessor('debit', {
        header: 'Debit',
        cell: (info) => (
          <span className={cn(
            'tabular-nums',
            info.getValue() > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-400'
          )}>
            {info.getValue() > 0 ? formatCurrency(info.getValue(), settings.currency) : '-'}
          </span>
        ),
        sortingFn: 'basic',
      }),
      columnHelper.accessor('credit', {
        header: 'Credit',
        cell: (info) => (
          <span className={cn(
            'tabular-nums',
            info.getValue() > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
          )}>
            {info.getValue() > 0 ? formatCurrency(info.getValue(), settings.currency) : '-'}
          </span>
        ),
        sortingFn: 'basic',
      }),
      columnHelper.display({
        id: 'flags',
        header: 'Flags',
        cell: (info) => {
          const row = info.row.original;
          const flags = [];
          if (row.isAnomaly) flags.push('anomaly');
          if (row.isDuplicate) flags.push('duplicate');
          if (row.hasDiscrepancy) flags.push('discrepancy');
          
          return flags.length > 0 ? (
            <div className="flex items-center gap-1">
              {flags.map((flag) => (
                <Badge
                  key={flag}
                  variant={flag === 'anomaly' ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  {flag}
                </Badge>
              ))}
            </div>
          ) : null;
        },
      }),
    ],
    [settings]
  );

  const table = useReactTable({
    data: transactions,
    columns,
    state: {
      sorting,
      columnFilters,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 15,
      },
    },
  });

  // Get unique categories for filter
  const categories = useMemo(() => {
    const cats = new Set(transactions.map((t) => t.category));
    return Array.from(cats).sort();
  }, [transactions]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search descriptions..."
            value={(table.getColumn('description')?.getFilterValue() as string) ?? ''}
            onChange={(e) => table.getColumn('description')?.setFilterValue(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={(table.getColumn('category')?.getFilterValue() as string) ?? 'all'}
          onValueChange={(value) =>
            table.getColumn('category')?.setFilterValue(value === 'all' ? undefined : value)
          }
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-slate-50 dark:bg-slate-900/50">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <button
                        className={cn(
                          'flex items-center gap-2 font-semibold',
                          header.column.getCanSort() && 'cursor-pointer select-none'
                        )}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <ArrowUp className="w-4 h-4" />,
                          desc: <ArrowDown className="w-4 h-4" />,
                        }[header.column.getIsSorted() as string] ?? null}
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row, index) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    index % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50/50 dark:bg-slate-900/30',
                    row.original.isAnomaly && 'bg-red-50 dark:bg-red-950/20',
                    row.original.isDuplicate && 'bg-amber-50 dark:bg-amber-950/20'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-slate-500">
                  No transactions found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            table.getFilteredRowModel().rows.length
          )}{' '}
          of {table.getFilteredRowModel().rows.length} transactions
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-slate-600 dark:text-slate-400 px-2">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
