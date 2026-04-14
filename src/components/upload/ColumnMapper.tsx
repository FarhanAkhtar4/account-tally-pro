// AccountTally Pro - Column Mapper Component
// Smart column mapping UI for mismatched headers

'use client';

import { useState, useMemo } from 'react';
import { ArrowRight, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ColumnMapping, ColumnType } from '@/types';
import { cn } from '@/lib/utils';

interface ColumnMapperProps {
  columns: string[];
  detectedTypes: Record<string, ColumnType>;
  onMappingComplete: (mapping: ColumnMapping) => void;
  onSkip?: () => void;
}

const REQUIRED_FIELDS: Array<{ key: keyof ColumnMapping; label: string; required: boolean }> = [
  { key: 'date', label: 'Date', required: true },
  { key: 'account', label: 'Account', required: true },
  { key: 'description', label: 'Description', required: false },
  { key: 'category', label: 'Category', required: false },
  { key: 'debit', label: 'Debit', required: true },
  { key: 'credit', label: 'Credit', required: true },
];

export function ColumnMapper({
  columns,
  detectedTypes,
  onMappingComplete,
  onSkip,
}: ColumnMapperProps) {
  const [errors, setErrors] = useState<string[]>([]);

  // Auto-fill detected mappings using useMemo
  const initialMapping = useMemo(() => {
    const autoMapping: Partial<ColumnMapping> = {};
    Object.entries(detectedTypes).forEach(([column, type]) => {
      if (type !== 'unknown' && type in autoMapping === false) {
        autoMapping[type as keyof ColumnMapping] = column;
      }
    });
    return autoMapping;
  }, [detectedTypes]);

  const [mapping, setMapping] = useState<Partial<ColumnMapping>>(initialMapping);

  const handleFieldChange = (field: keyof ColumnMapping, value: string) => {
    setMapping((prev) => ({ ...prev, [field]: value }));
    setErrors([]);
  };

  const validateMapping = (): boolean => {
    const missing: string[] = [];
    REQUIRED_FIELDS.forEach((field) => {
      if (field.required && !mapping[field.key]) {
        missing.push(field.label);
      }
    });

    if (missing.length > 0) {
      setErrors([`Required fields missing: ${missing.join(', ')}`]);
      return false;
    }

    return true;
  };

  const handleContinue = () => {
    if (validateMapping()) {
      onMappingComplete(mapping as ColumnMapping);
    }
  };

  // Calculate completion percentage
  const completedFields = REQUIRED_FIELDS.filter((f) => mapping[f.key]).length;
  const completionPercent = (completedFields / REQUIRED_FIELDS.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-400">Mapping Progress</span>
          <span className="font-medium">{completedFields}/{REQUIRED_FIELDS.length} fields</span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Mapping grid */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
        {REQUIRED_FIELDS.map((field) => {
          const selectedColumn = mapping[field.key];
          const detectedColumn = Object.entries(detectedTypes).find(
            ([_, type]) => type === field.key
          )?.[0];
          const isAutoDetected = selectedColumn === detectedColumn;

          return (
            <div
              key={field.key}
              className="flex items-center gap-4 p-4"
            >
              <div className="w-32 flex-shrink-0">
                <span className={cn(
                  'font-medium',
                  field.required ? 'text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'
                )}>
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </span>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />

              <Select
                value={selectedColumn || ''}
                onValueChange={(value) => handleFieldChange(field.key, value)}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a column..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {columns.map((column) => (
                    <SelectItem key={column} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedColumn && (
                <div className="w-24 flex-shrink-0">
                  {isAutoDetected ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                      <Check className="w-3 h-3" />
                      Auto-detected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                      <Check className="w-3 h-3" />
                      Mapped
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium">Validation Error</span>
          </div>
          <ul className="mt-2 text-sm text-red-600 dark:text-red-400 list-disc list-inside">
            {errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        {onSkip && (
          <Button variant="ghost" onClick={onSkip}>
            Skip Mapping
          </Button>
        )}
        <div className="flex gap-3 ml-auto">
          <Button variant="outline" onClick={onSkip}>
            Cancel
          </Button>
          <Button onClick={handleContinue}>
            Continue to Analysis
          </Button>
        </div>
      </div>
    </div>
  );
}
