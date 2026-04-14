// AccountTally Pro - Empty State Component
// Displayed when there's no data

'use client';

import { FileSpreadsheet, Upload, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  type: 'upload' | 'data' | 'analysis' | 'export';
  onAction?: () => void;
  actionLabel?: string;
}

const STATES = {
  upload: {
    icon: Upload,
    title: 'No data uploaded yet',
    description: 'Upload a file (CSV, XLSX, JSON) or enter data manually to get started.',
    actionLabel: 'Upload File',
  },
  data: {
    icon: FileSpreadsheet,
    title: 'No transactions found',
    description: 'The uploaded file appears to be empty or could not be parsed.',
    actionLabel: 'Try Again',
  },
  analysis: {
    icon: BarChart3,
    title: 'Analysis pending',
    description: 'Upload and map your data to see the analysis dashboard.',
    actionLabel: 'Go to Upload',
  },
  export: {
    icon: FileSpreadsheet,
    title: 'No data to export',
    description: 'Complete the analysis step before exporting reports.',
    actionLabel: 'Go to Analysis',
  },
};

export function EmptyState({ type, onAction, actionLabel }: EmptyStateProps) {
  const state = STATES[type];
  const Icon = state.icon;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6">
        <Icon className="w-12 h-12 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
        {state.title}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 text-center max-w-md mb-6">
        {state.description}
      </p>
      {onAction && (
        <Button onClick={onAction} size="lg">
          {actionLabel || state.actionLabel}
        </Button>
      )}
    </div>
  );
}
