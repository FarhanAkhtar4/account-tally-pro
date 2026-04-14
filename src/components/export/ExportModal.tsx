// AccountTally Pro - Export Modal Component
// Modal for exporting to Excel and Word

'use client';

import { useState } from 'react';
import { FileSpreadsheet, FileText, Download, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Transaction, TallyResult, AnalysisResult, Settings } from '@/types';
import { cn } from '@/lib/utils';

interface ExportModalProps {
  transactions: Transaction[];
  tallyResult: TallyResult | null;
  analysisResult: AnalysisResult | null;
  settings: Settings;
  onExportExcel: () => void;
  onExportWord: () => void;
  trigger?: React.ReactNode;
}

export function ExportModal({
  transactions,
  tallyResult,
  analysisResult,
  settings,
  onExportExcel,
  onExportWord,
  trigger,
}: ExportModalProps) {
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [exported, setExported] = useState<{ excel: boolean; word: boolean }>({
    excel: false,
    word: false,
  });

  const handleExport = async (type: 'excel' | 'word') => {
    setIsExporting(type);
    try {
      if (type === 'excel') {
        onExportExcel();
      } else {
        onExportWord();
      }
      setExported((prev) => ({ ...prev, [type]: true }));
    } finally {
      setIsExporting(null);
    }
  };

  const hasData = transactions.length > 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Export Report</DialogTitle>
          <DialogDescription>
            Download your financial report in Excel or Word format
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Excel Export */}
          <Card
            className={cn(
              'cursor-pointer transition-all hover:border-blue-400',
              exported.excel && 'border-emerald-400'
            )}
            onClick={() => hasData && !isExporting && handleExport('excel')}
          >
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">Excel (.xlsx)</CardTitle>
                <CardDescription>
                  Multi-sheet workbook with all data and analysis
                </CardDescription>
              </div>
              {isExporting === 'excel' ? (
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              ) : exported.excel ? (
                <Download className="w-5 h-5 text-emerald-500" />
              ) : null}
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-sm text-slate-500">
                Includes: Summary, Ledger, Categories, Discrepancies, Monthly Report
              </div>
            </CardContent>
          </Card>

          {/* Word Export */}
          <Card
            className={cn(
              'cursor-pointer transition-all hover:border-blue-400',
              exported.word && 'border-emerald-400'
            )}
            onClick={() => hasData && !isExporting && handleExport('word')}
          >
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">Word (.docx)</CardTitle>
                <CardDescription>
                  Professional document with executive summary
                </CardDescription>
              </div>
              {isExporting === 'word' ? (
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              ) : exported.word ? (
                <Download className="w-5 h-5 text-emerald-500" />
              ) : null}
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-sm text-slate-500">
                Includes: Cover page, KPIs, Category breakdown, Monthly summary, Ledger appendix
              </div>
            </CardContent>
          </Card>
        </div>

        {!hasData && (
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-4 text-sm text-amber-700 dark:text-amber-300">
            Please upload and analyze data before exporting reports.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
