// AccountTally Pro - KPI Cards Component
// Display key performance indicators

'use client';

import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Building2,
  DollarSign,
  Activity,
  CreditCard,
  Wallet,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TallyResult, AnalysisResult } from '@/types';
import { formatCurrency, formatNumber, formatPercentage } from '@/utils/formatters';
import { useSettings } from '@/store/appStore';
import { cn } from '@/lib/utils';

interface KPICardsProps {
  tallyResult: TallyResult | null;
  analysisResult: AnalysisResult | null;
}

export function KPICards({ tallyResult, analysisResult }: KPICardsProps) {
  const settings = useSettings();

  if (!tallyResult) {
    return null;
  }

  const kpis = [
    {
      title: 'Total Debits',
      value: formatCurrency(tallyResult.totalDebits, settings.currency),
      icon: ArrowUpRight,
      iconColor: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      trend: analysisResult?.trendDirection === 'increasing' ? 'up' : 
             analysisResult?.trendDirection === 'decreasing' ? 'down' : 'stable',
      trendValue: analysisResult?.trendPercentage,
    },
    {
      title: 'Total Credits',
      value: formatCurrency(tallyResult.totalCredits, settings.currency),
      icon: ArrowDownRight,
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/20',
      trend: 'stable',
    },
    {
      title: 'Net Balance',
      value: formatCurrency(tallyResult.netBalance, settings.currency),
      icon: Wallet,
      iconColor: tallyResult.netBalance >= 0 ? 'text-emerald-500' : 'text-red-500',
      bgColor: tallyResult.netBalance >= 0 
        ? 'bg-emerald-50 dark:bg-emerald-950/20' 
        : 'bg-red-50 dark:bg-red-950/20',
      trend: tallyResult.netBalance >= 0 ? 'up' : 'down',
    },
    {
      title: 'Tally Status',
      value: tallyResult.isBalanced ? 'Balanced' : 'Discrepancy',
      icon: tallyResult.isBalanced ? Activity : AlertTriangle,
      iconColor: tallyResult.isBalanced ? 'text-emerald-500' : 'text-amber-500',
      bgColor: tallyResult.isBalanced 
        ? 'bg-emerald-50 dark:bg-emerald-950/20' 
        : 'bg-amber-50 dark:bg-amber-950/20',
      trend: tallyResult.isBalanced ? 'stable' : 'down',
    },
  ];

  const additionalKPIs = [
    {
      title: 'Largest Transaction',
      value: formatCurrency(getLargestTransaction(tallyResult), settings.currency),
      icon: DollarSign,
      iconColor: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-950/20',
    },
    {
      title: 'Most Active Account',
      value: getMostActiveAccount(tallyResult),
      icon: Building2,
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
    },
    {
      title: 'Discrepancies',
      value: tallyResult.discrepancies.length.toString(),
      icon: AlertTriangle,
      iconColor: tallyResult.discrepancies.length > 0 ? 'text-amber-500' : 'text-slate-400',
      bgColor: tallyResult.discrepancies.length > 0 
        ? 'bg-amber-50 dark:bg-amber-950/20' 
        : 'bg-slate-50 dark:bg-slate-900/20',
    },
    {
      title: 'Health Score',
      value: `${analysisResult?.financialHealthScore || 0}%`,
      icon: Activity,
      iconColor: (analysisResult?.financialHealthScore || 0) >= 80 ? 'text-emerald-500' :
                 (analysisResult?.financialHealthScore || 0) >= 60 ? 'text-amber-500' : 'text-red-500',
      bgColor: (analysisResult?.financialHealthScore || 0) >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/20' :
               (analysisResult?.financialHealthScore || 0) >= 60 ? 'bg-amber-50 dark:bg-amber-950/20' : 
               'bg-red-50 dark:bg-red-950/20',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {kpi.title}
              </CardTitle>
              <div className={cn('p-2 rounded-lg', kpi.bgColor)}>
                <kpi.icon className={cn('w-4 h-4', kpi.iconColor)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {kpi.value}
              </div>
              {kpi.trendValue !== undefined && (
                <div className="flex items-center gap-1 mt-1 text-sm">
                  {kpi.trend === 'up' && (
                    <>
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-500">{formatPercentage(kpi.trendValue)}</span>
                    </>
                  )}
                  {kpi.trend === 'down' && (
                    <>
                      <TrendingDown className="w-4 h-4 text-red-500" />
                      <span className="text-red-500">{formatPercentage(kpi.trendValue)}</span>
                    </>
                  )}
                  {kpi.trend === 'stable' && (
                    <>
                      <Minus className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-400">Stable</span>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {additionalKPIs.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {kpi.title}
              </CardTitle>
              <div className={cn('p-2 rounded-lg', kpi.bgColor)}>
                <kpi.icon className={cn('w-4 h-4', kpi.iconColor)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                {kpi.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Helper functions
function getLargestTransaction(tallyResult: TallyResult): number {
  let max = 0;
  tallyResult.accountTotals.forEach((a) => {
    max = Math.max(max, Math.abs(a.totalDebit), Math.abs(a.totalCredit));
  });
  return max;
}

function getMostActiveAccount(tallyResult: TallyResult): string {
  if (tallyResult.accountTotals.length === 0) return 'N/A';
  const sorted = [...tallyResult.accountTotals].sort((a, b) => b.transactionCount - a.transactionCount);
  return sorted[0].account;
}
