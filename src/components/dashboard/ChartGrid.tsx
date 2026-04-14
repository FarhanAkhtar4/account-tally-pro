// AccountTally Pro - Chart Grid Component
// All visualization charts

'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TallyResult, Transaction, AnalysisResult } from '@/types';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import { useSettings } from '@/store/appStore';
import { getDailyDensity, getAccountBalanceData } from '@/utils/analysisEngine';

interface ChartGridProps {
  transactions: Transaction[];
  tallyResult: TallyResult | null;
  analysisResult: AnalysisResult | null;
}

// Color palette for charts
const COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#f97316', // orange
  '#ec4899', // pink
];

// Custom tooltip component - defined outside to avoid re-render issues
interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
  currency: string;
}

function ChartTooltip({ active, payload, label, currency }: TooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
        <p className="font-medium text-slate-900 dark:text-slate-100">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {formatCurrency(entry.value, currency as any)}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export function ChartGrid({ transactions, tallyResult, analysisResult }: ChartGridProps) {
  const settings = useSettings();

  // Monthly comparison data
  const monthlyData = useMemo(() => {
    if (!tallyResult?.periodTotals) return [];
    return tallyResult.periodTotals
      .filter((p) => p.periodType === 'monthly')
      .sort((a, b) => a.period.localeCompare(b.period))
      .map((p) => ({
        name: p.period,
        Debit: p.totalDebit,
        Credit: p.totalCredit,
        Net: p.netFlow,
      }));
  }, [tallyResult]);

  // Category breakdown data
  const categoryData = useMemo(() => {
    if (!tallyResult?.categoryTotals) return [];
    return tallyResult.categoryTotals
      .slice(0, 8)
      .map((c) => ({
        name: c.category,
        value: Math.abs(c.totalDebit + c.totalCredit),
        percentage: c.percentage,
      }));
  }, [tallyResult]);

  // Running balance data
  const balanceData = useMemo(() => {
    return getAccountBalanceData(transactions);
  }, [transactions]);

  // Daily density for heatmap
  const dailyDensity = useMemo(() => {
    return getDailyDensity(transactions);
  }, [transactions]);

  // Stacked bar data
  const stackedData = useMemo(() => {
    if (!tallyResult?.periodTotals) return [];
    return tallyResult.periodTotals
      .filter((p) => p.periodType === 'monthly')
      .sort((a, b) => a.period.localeCompare(b.period))
      .map((p) => ({
        name: p.period,
        Income: p.totalCredit,
        Expense: p.totalDebit,
      }));
  }, [tallyResult]);

  // Waterfall data
  const waterfallData = useMemo(() => {
    if (!tallyResult?.periodTotals) return [];
    const monthly = tallyResult.periodTotals
      .filter((p) => p.periodType === 'monthly')
      .sort((a, b) => a.period.localeCompare(b.period));

    const result: { name: string; value: number; type: string }[] = [];
    let runningTotal = 0;

    monthly.forEach((p, _i) => {
      const netIncome = p.totalCredit - p.totalDebit;
      result.push({
        name: `${p.period} Net`,
        value: Math.abs(netIncome),
        type: netIncome >= 0 ? 'positive' : 'negative',
      });
      runningTotal += netIncome;
    });

    result.push({
      name: 'Total',
      value: Math.abs(runningTotal),
      type: 'total',
    });

    return result;
  }, [tallyResult]);

  // Tooltip renderer function
  const renderTooltip = (props: any) => (
    <ChartTooltip {...props} currency={settings.currency} />
  );

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="heatmap">Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          {/* Monthly Debit vs Credit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Debit vs Credit</CardTitle>
                <CardDescription>Compare monthly inflows and outflows</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => formatNumber(v, 0)} />
                      <Tooltip content={renderTooltip} />
                      <Legend />
                      <Bar dataKey="Debit" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Credit" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Running Balance */}
            <Card>
              <CardHeader>
                <CardTitle>Running Balance Over Time</CardTitle>
                <CardDescription>Track cumulative balance changes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={balanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => formatNumber(v, 0)} />
                      <Tooltip content={renderTooltip} />
                      <Legend />
                      {Object.keys(balanceData[0] || {})
                        .filter((k) => k !== 'date')
                        .map((account, index) => (
                          <Area
                            key={account}
                            type="monotone"
                            dataKey={account}
                            stackId="1"
                            stroke={COLORS[index % COLORS.length]}
                            fill={COLORS[index % COLORS.length]}
                            fillOpacity={0.3}
                          />
                        ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Income vs Expense Stacked */}
          <Card>
            <CardHeader>
              <CardTitle>Income vs Expense by Period</CardTitle>
              <CardDescription>Stacked view of financial activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={stackedData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => formatNumber(v, 0)} />
                    <Tooltip content={renderTooltip} />
                    <Legend />
                    <Bar dataKey="Income" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Expense" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Breakdown Tab */}
        <TabsContent value="breakdown" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown by Category</CardTitle>
                <CardDescription>Distribution of spending across categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                        labelLine={false}
                      >
                        {categoryData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value, settings.currency)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Category Bar Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Category Analysis</CardTitle>
                <CardDescription>Top categories by transaction volume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" stroke="#64748b" fontSize={12} tickFormatter={(v) => formatNumber(v, 0)} />
                      <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={100} />
                      <Tooltip content={renderTooltip} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {categoryData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6 mt-6">
          {/* Net Cash Flow Waterfall */}
          <Card>
            <CardHeader>
              <CardTitle>Net Cash Flow Waterfall</CardTitle>
              <CardDescription>Monthly net position visualization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={waterfallData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => formatNumber(v, 0)} />
                    <Tooltip content={renderTooltip} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {waterfallData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.type === 'positive'
                              ? '#10b981'
                              : entry.type === 'negative'
                              ? '#ef4444'
                              : '#3b82f6'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Expense Categories</CardTitle>
                <CardDescription>Highest spending categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResult?.topExpenseCategories.slice(0, 5).map((cat, index) => (
                    <div key={cat.category} className="flex items-center gap-4">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: COLORS[index] }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {cat.category}
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            {formatCurrency(cat.amount, settings.currency)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${cat.percentage}%`,
                              backgroundColor: COLORS[index],
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Revenue Sources</CardTitle>
                <CardDescription>Highest income sources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResult?.topRevenueSources.slice(0, 5).map((cat, index) => (
                    <div key={cat.category} className="flex items-center gap-4">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: COLORS[index + 3] }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {cat.category}
                          </span>
                          <span className="text-slate-600 dark:text-slate-400">
                            {formatCurrency(cat.amount, settings.currency)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${cat.percentage}%`,
                              backgroundColor: COLORS[index + 3],
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Heatmap Tab */}
        <TabsContent value="heatmap" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Daily Transaction Activity</CardTitle>
              <CardDescription>Transaction density over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyDensity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-3">
                              <p className="font-medium">{label}</p>
                              <p className="text-sm text-slate-600">
                                Transactions: {payload[0].value}
                              </p>
                              {payload[1] && (
                                <p className="text-sm text-slate-600">
                                  Amount: {formatCurrency(payload[1].value as number, settings.currency)}
                                </p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
