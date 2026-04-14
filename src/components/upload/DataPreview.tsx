// AccountTally Pro - Data Preview Component
// Preview uploaded data with summary

'use client';

import { useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Transaction, ParseError } from '@/types';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { useSettings } from '@/store/appStore';
import { AlertTriangle, CheckCircle, FileSpreadsheet, Calendar, DollarSign } from 'lucide-react';

interface DataPreviewProps {
  transactions: Transaction[];
  errors: ParseError[];
  onProceed: () => void;
  onBack: () => void;
}

export function DataPreview({ transactions, errors, onProceed, onBack }: DataPreviewProps) {
  const settings = useSettings();

  // Calculate summary stats
  const summary = useMemo(() => {
    if (transactions.length === 0) return null;

    const dates = transactions.map((t) => t.date.getTime());
    const totalDebit = transactions.reduce((sum, t) => sum + t.debit, 0);
    const totalCredit = transactions.reduce((sum, t) => sum + t.credit, 0);
    const accounts = new Set(transactions.map((t) => t.account));
    const categories = new Set(transactions.map((t) => t.category));

    return {
      rowCount: transactions.length,
      dateRange: {
        start: new Date(Math.min(...dates)),
        end: new Date(Math.max(...dates)),
      },
      totalDebit,
      totalCredit,
      netBalance: totalCredit - totalDebit,
      accountCount: accounts.size,
      categoryCount: categories.size,
    };
  }, [transactions]);

  if (!summary) {
    return (
      <div className="text-center py-8 text-slate-500">
        No data to preview
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={<FileSpreadsheet className="w-5 h-5" />}
          label="Total Rows"
          value={summary.rowCount.toString()}
          color="blue"
        />
        <SummaryCard
          icon={<Calendar className="w-5 h-5" />}
          label="Date Range"
          value={`${formatDate(summary.dateRange.start, 'MM/DD/YYYY')} - ${formatDate(summary.dateRange.end, 'MM/DD/YYYY')}`}
          color="purple"
          small
        />
        <SummaryCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Total Debits"
          value={formatCurrency(summary.totalDebit, settings.currency)}
          color="red"
        />
        <SummaryCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Total Credits"
          value={formatCurrency(summary.totalCredit, settings.currency)}
          color="green"
        />
      </div>

      {/* Errors Alert */}
      {errors.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium">{errors.length} parsing warnings</span>
          </div>
          <ScrollArea className="h-24">
            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
              {errors.slice(0, 10).map((error, i) => (
                <li key={i}>
                  Row {error.row}: {error.message}
                </li>
              ))}
              {errors.length > 10 && (
                <li>...and {errors.length - 10} more</li>
              )}
            </ul>
          </ScrollArea>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Data Preview</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing first 20 rows of {transactions.length} total
          </p>
        </div>
        <ScrollArea className="h-80">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Debit</TableHead>
                <TableHead className="text-right">Credit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.slice(0, 20).map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">
                    {formatDate(transaction.date, settings.dateFormat)}
                  </TableCell>
                  <TableCell>{transaction.account}</TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {transaction.description}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{transaction.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {transaction.debit > 0 ? formatCurrency(transaction.debit, settings.currency) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {transaction.credit > 0 ? formatCurrency(transaction.credit, settings.currency) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      {/* Additional Stats */}
      <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
        <span>
          <strong className="text-slate-900 dark:text-slate-100">{summary.accountCount}</strong> unique accounts
        </span>
        <span>
          <strong className="text-slate-900 dark:text-slate-100">{summary.categoryCount}</strong> categories
        </span>
        <span>
          Net Balance: <strong className={summary.netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}>
            {formatCurrency(summary.netBalance, settings.currency)}
          </strong>
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <CheckCircle className="w-5 h-5" />
          <span>Data validated successfully</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          >
            Back
          </button>
          <button
            onClick={onProceed}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Proceed to Analysis
          </button>
        </div>
      </div>
    </div>
  );
}

// Summary card component
interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'blue' | 'green' | 'red' | 'purple';
  small?: boolean;
}

function SummaryCard({ icon, label, value, color, small }: SummaryCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400',
    green: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400',
    red: 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400',
    purple: 'bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400',
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center mb-3', colorClasses[color])}>
        {icon}
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className={cn('font-semibold text-slate-900 dark:text-slate-100', small ? 'text-sm' : 'text-lg')}>
        {value}
      </p>
    </div>
  );
}

import { cn } from '@/lib/utils';
