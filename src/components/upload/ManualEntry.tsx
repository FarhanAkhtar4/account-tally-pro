// AccountTally Pro - Manual Data Entry Component
// Editable grid for manual transaction input

'use client';

import { useState } from 'react';
import { Plus, Trash2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Transaction } from '@/types';
import { generateId, parseNumber } from '@/utils/formatters';

const DEFAULT_CATEGORIES = [
  'Revenue',
  'Operations',
  'Payroll',
  'Technology',
  'Marketing',
  'Assets',
  'Other',
];

const DEFAULT_ACCOUNTS = ['Cash', 'Bank', 'Accounts Receivable', 'Accounts Payable'];

interface ManualEntryProps {
  onSubmit: (transactions: Transaction[]) => void;
  onCancel: () => void;
}

interface EditableTransaction {
  id: string;
  date: string;
  account: string;
  description: string;
  category: string;
  debit: string;
  credit: string;
}

function createEmptyRow(): EditableTransaction {
  const today = new Date().toISOString().split('T')[0];
  return {
    id: generateId(),
    date: today,
    account: '',
    description: '',
    category: '',
    debit: '0',
    credit: '0',
  };
}

export function ManualEntry({ onSubmit, onCancel }: ManualEntryProps) {
  const [rows, setRows] = useState<EditableTransaction[]>([createEmptyRow()]);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customAccounts, setCustomAccounts] = useState<string[]>([]);

  const updateRow = (id: string, field: keyof EditableTransaction, value: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      )
    );
  };

  const addRow = () => {
    setRows((prev) => [...prev, createEmptyRow()]);
  };

  const deleteRow = (id: string) => {
    setRows((prev) => {
      if (prev.length === 1) return [createEmptyRow()];
      return prev.filter((row) => row.id !== id);
    });
  };

  const duplicateRow = (id: string) => {
    setRows((prev) => {
      const index = prev.findIndex((row) => row.id === id);
      if (index === -1) return prev;
      const newRow = { ...prev[index], id: generateId() };
      const newRows = [...prev];
      newRows.splice(index + 1, 0, newRow);
      return newRows;
    });
  };

  const handleSubmit = () => {
    const transactions: Transaction[] = rows
      .filter((row) => row.date && (parseNumber(row.debit) > 0 || parseNumber(row.credit) > 0))
      .map((row) => ({
        id: generateId(),
        date: new Date(row.date),
        account: row.account || 'Unknown',
        description: row.description,
        category: row.category || 'Uncategorized',
        debit: parseNumber(row.debit),
        credit: parseNumber(row.credit),
      }));

    if (transactions.length === 0) {
      alert('Please enter at least one valid transaction');
      return;
    }

    onSubmit(transactions);
  };

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const allAccounts = [...DEFAULT_ACCOUNTS, ...customAccounts];

  const handleAccountChange = (id: string, value: string) => {
    updateRow(id, 'account', value);
    if (value && !allAccounts.includes(value)) {
      setCustomAccounts((prev) => [...prev, value]);
    }
  };

  const handleCategoryChange = (id: string, value: string) => {
    updateRow(id, 'category', value);
    if (value && !allCategories.includes(value)) {
      setCustomCategories((prev) => [...prev, value]);
    }
  };

  const validRowCount = rows.filter(r => parseNumber(r.debit) > 0 || parseNumber(r.credit) > 0).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Manual Data Entry</h3>
          <p className="text-sm text-slate-500">Enter transactions manually or paste from spreadsheet</p>
        </div>
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="w-4 h-4 mr-2" />
          Add Row
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Date</TableHead>
                <TableHead className="w-36">Account</TableHead>
                <TableHead className="min-w-[200px]">Description</TableHead>
                <TableHead className="w-32">Category</TableHead>
                <TableHead className="w-28 text-right">Debit</TableHead>
                <TableHead className="w-28 text-right">Credit</TableHead>
                <TableHead className="w-20 text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Input
                      type="date"
                      value={row.date}
                      onChange={(e) => updateRow(row.id, 'date', e.target.value)}
                      className="w-full"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={row.account}
                      onChange={(e) => handleAccountChange(row.id, e.target.value)}
                      placeholder="Account"
                      className="w-full"
                      list={`accounts-${row.id}`}
                    />
                    <datalist id={`accounts-${row.id}`}>
                      {allAccounts.map((acc) => (
                        <option key={acc} value={acc} />
                      ))}
                    </datalist>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={row.description}
                      onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                      placeholder="Description"
                      className="w-full"
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={row.category}
                      onValueChange={(v) => handleCategoryChange(row.id, v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {allCategories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={row.debit}
                      onChange={(e) => updateRow(row.id, 'debit', e.target.value)}
                      placeholder="0.00"
                      className="w-full text-right"
                      min="0"
                      step="0.01"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={row.credit}
                      onChange={(e) => updateRow(row.id, 'credit', e.target.value)}
                      placeholder="0.00"
                      className="w-full text-right"
                      min="0"
                      step="0.01"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => duplicateRow(row.id)}
                        title="Duplicate row"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteRow(row.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Delete row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
        <span className="text-sm text-slate-500">
          {rows.length} row{rows.length !== 1 ? 's' : ''} • {validRowCount} with data
        </span>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            Add Transactions ({validRowCount})
          </Button>
        </div>
      </div>
    </div>
  );
}
