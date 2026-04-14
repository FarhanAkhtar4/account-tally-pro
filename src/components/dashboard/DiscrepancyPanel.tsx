// AccountTally Pro - Discrepancy Panel Component
// Shows discrepancies, anomalies, and issues found

'use client';

import { useMemo } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  TrendingUp,
  TrendingDown,
  Copy,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { TallyResult, AnalysisResult, Discrepancy } from '@/types';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { useSettings } from '@/store/appStore';
import { cn } from '@/lib/utils';

interface DiscrepancyPanelProps {
  tallyResult: TallyResult | null;
  analysisResult: AnalysisResult | null;
}

export function DiscrepancyPanel({ tallyResult, analysisResult }: DiscrepancyPanelProps) {
  const settings = useSettings();

  // Group discrepancies by type
  const groupedDiscrepancies = useMemo(() => {
    if (!tallyResult?.discrepancies) return {};
    
    return tallyResult.discrepancies.reduce((acc, d) => {
      if (!acc[d.type]) acc[d.type] = [];
      acc[d.type].push(d);
      return acc;
    }, {} as Record<string, Discrepancy[]>);
  }, [tallyResult]);

  const hasDiscrepancies = tallyResult?.discrepancies && tallyResult.discrepancies.length > 0;
  const hasAnomalies = analysisResult?.anomalies && analysisResult.anomalies.length > 0;
  const hasDuplicates = analysisResult?.duplicates && analysisResult.duplicates.length > 0;

  // Calculate summary
  const summary = useMemo(() => {
    return {
      totalIssues: (tallyResult?.discrepancies?.length || 0) + 
                   (analysisResult?.anomalies?.length || 0) + 
                   (analysisResult?.duplicates?.length || 0),
      criticalCount: tallyResult?.discrepancies?.filter(d => d.severity === 'high').length || 0,
      warningCount: tallyResult?.discrepancies?.filter(d => d.severity === 'medium').length || 0,
      infoCount: tallyResult?.discrepancies?.filter(d => d.severity === 'low').length || 0,
    };
  }, [tallyResult, analysisResult]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className={cn(summary.totalIssues === 0 && 'border-emerald-200 dark:border-emerald-800')}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              {summary.totalIssues === 0 ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-amber-500" />
              )}
              <div>
                <p className="text-2xl font-bold">{summary.totalIssues}</p>
                <p className="text-sm text-slate-500">Total Issues</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{summary.criticalCount}</p>
                <p className="text-sm text-slate-500">Critical</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">{summary.warningCount}</p>
                <p className="text-sm text-slate-500">Warnings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Info className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{summary.infoCount}</p>
                <p className="text-sm text-slate-500">Info</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* All Clear Message */}
      {summary.totalIssues === 0 && (
        <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <div>
                <h3 className="font-semibold text-emerald-800 dark:text-emerald-200">
                  All Clear!
                </h3>
                <p className="text-emerald-600 dark:text-emerald-400">
                  No discrepancies, anomalies, or issues detected in your data.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discrepancies Accordion */}
      {hasDiscrepancies && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Discrepancies Found
            </CardTitle>
            <CardDescription>
              Issues detected during tally and reconciliation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {Object.entries(groupedDiscrepancies).map(([type, items]) => (
                <AccordionItem key={type} value={type}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      {getDiscrepancyIcon(type)}
                      <span className="capitalize">{type.replace('_', ' ')}</span>
                      <Badge variant="secondary">{items.length}</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      {items.map((item, index) => (
                        <div
                          key={index}
                          className={cn(
                            'p-3 rounded-lg border',
                            item.severity === 'high' && 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800',
                            item.severity === 'medium' && 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800',
                            item.severity === 'low' && 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <Badge
                              variant={
                                item.severity === 'high' ? 'destructive' :
                                item.severity === 'medium' ? 'default' : 'secondary'
                              }
                            >
                              {item.severity}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm">{item.message}</p>
                          {item.details && Object.keys(item.details).length > 0 && (
                            <div className="mt-2 text-xs text-slate-500">
                              {Object.entries(item.details).map(([key, value]) => (
                                <span key={key} className="mr-3">
                                  {key}: {String(value)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      {/* Anomalies */}
      {hasAnomalies && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              Statistical Anomalies
            </CardTitle>
            <CardDescription>
              Transactions that deviate significantly from the norm (≥2 std dev)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {analysisResult?.anomalies.map((anomaly, index) => (
                  <div
                    key={index}
                    className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {formatCurrency(anomaly.amount, settings.currency)}
                      </span>
                      <Badge variant="outline" className="text-purple-600">
                        {anomaly.deviation.toFixed(1)}σ
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {anomaly.reason}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(anomaly.date, settings.dateFormat)} • {anomaly.account}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Duplicates */}
      {hasDuplicates && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5 text-orange-500" />
              Potential Duplicates
            </CardTitle>
            <CardDescription>
              Transactions with identical amount, date, and description
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {analysisResult?.duplicates.map((dup, index) => (
                  <div
                    key={index}
                    className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {formatCurrency(dup.amount, settings.currency)}
                      </span>
                      <Badge variant="outline" className="text-orange-600">
                        {dup.count} copies
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {dup.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(dup.date, settings.dateFormat)}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Zero Balance Accounts */}
      {analysisResult?.zeroBalanceAccounts && analysisResult.zeroBalanceAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ban className="w-5 h-5 text-slate-500" />
              Zero Balance Accounts
            </CardTitle>
            <CardDescription>
              Accounts with no net activity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {analysisResult.zeroBalanceAccounts.map((account, index) => (
                <Badge key={index} variant="outline">
                  {account}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function getDiscrepancyIcon(type: string) {
  switch (type) {
    case 'balance_mismatch':
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    case 'duplicate':
      return <Copy className="w-4 h-4 text-orange-500" />;
    case 'anomaly':
      return <TrendingUp className="w-4 h-4 text-purple-500" />;
    case 'zero_balance':
      return <Ban className="w-4 h-4 text-slate-500" />;
    default:
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
  }
}
