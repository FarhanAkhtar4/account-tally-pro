// AccountTally Pro - Analysis Engine
// Comprehensive financial analysis and insights generation

import { 
  Transaction, 
  AnalysisResult, 
  CategoryRanking, 
  MonthChange,
  TallyResult,
  CategoryTotal,
  PeriodTotal
} from '@/types';
import { detectAnomalies } from './anomalyDetector';
import { getPeriodString } from './formatters';

/**
 * Main analysis function - generates comprehensive financial analysis
 */
export function analyzeTransactions(
  transactions: Transaction[], 
  tallyResult: TallyResult
): AnalysisResult {
  if (!transactions || transactions.length === 0) {
    return createEmptyAnalysisResult();
  }

  // Trend analysis
  const trendAnalysis = analyzeTrend(tallyResult.periodTotals);
  
  // Top expense categories
  const topExpenses = getTopCategories(tallyResult.categoryTotals, 'expense', 5);
  
  // Top revenue sources
  const topRevenue = getTopCategories(tallyResult.categoryTotals, 'revenue', 5);
  
  // Month-over-month changes
  const monthChanges = calculateMonthOverMonthChanges(tallyResult.periodTotals);
  
  // Anomaly detection
  const anomalies = detectAnomalies(transactions);
  
  // Zero balance accounts
  const zeroBalanceAccounts = findZeroBalanceAccounts(tallyResult.accountTotals);
  
  // Duplicate detection
  const duplicates = findDuplicates(transactions);
  
  // Generate narrative
  const summaryNarrative = generateSummaryNarrative(
    transactions,
    tallyResult,
    trendAnalysis,
    topExpenses,
    anomalies
  );
  
  // Financial health score
  const financialHealthScore = calculateFinancialHealthScore(
    tallyResult,
    anomalies.length,
    duplicates.length
  );

  return {
    trendDirection: trendAnalysis.direction,
    trendPercentage: trendAnalysis.percentage,
    topExpenseCategories: topExpenses,
    topRevenueSources: topRevenue,
    monthOverMonthChanges: monthChanges,
    anomalies,
    zeroBalanceAccounts,
    duplicates,
    summaryNarrative,
    financialHealthScore,
  };
}

/**
 * Analyze spending/balance trend
 */
function analyzeTrend(periodTotals: PeriodTotal[]): {
  direction: 'increasing' | 'decreasing' | 'stable';
  percentage: number;
} {
  const monthlyTotals = periodTotals
    .filter(p => p.periodType === 'monthly')
    .sort((a, b) => a.period.localeCompare(b.period));

  if (monthlyTotals.length < 2) {
    return { direction: 'stable', percentage: 0 };
  }

  // Compare first half vs second half
  const midPoint = Math.floor(monthlyTotals.length / 2);
  const firstHalf = monthlyTotals.slice(0, midPoint);
  const secondHalf = monthlyTotals.slice(midPoint);

  const firstHalfAvg = average(firstHalf.map(p => p.totalDebit));
  const secondHalfAvg = average(secondHalf.map(p => p.totalDebit));

  if (firstHalfAvg === 0) {
    return { direction: 'stable', percentage: 0 };
  }

  const changePercent = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

  if (Math.abs(changePercent) < 5) {
    return { direction: 'stable', percentage: changePercent };
  }

  return {
    direction: changePercent > 0 ? 'increasing' : 'decreasing',
    percentage: changePercent,
  };
}

/**
 * Get top categories by spending or revenue
 */
function getTopCategories(
  categoryTotals: CategoryTotal[],
  type: 'expense' | 'revenue',
  limit: number
): CategoryRanking[] {
  const sorted = [...categoryTotals]
    .filter(c => type === 'expense' ? c.totalDebit > 0 : c.totalCredit > 0)
    .sort((a, b) => {
      const aValue = type === 'expense' ? a.totalDebit : a.totalCredit;
      const bValue = type === 'expense' ? b.totalDebit : b.totalCredit;
      return bValue - aValue;
    });

  const total = sorted.reduce((sum, c) => {
    return sum + (type === 'expense' ? c.totalDebit : c.totalCredit);
  }, 0);

  return sorted.slice(0, limit).map(c => ({
    category: c.category,
    amount: type === 'expense' ? c.totalDebit : c.totalCredit,
    percentage: total > 0 ? ((type === 'expense' ? c.totalDebit : c.totalCredit) / total) * 100 : 0,
    transactionCount: c.transactionCount,
  }));
}

/**
 * Calculate month-over-month changes
 */
function calculateMonthOverMonthChanges(periodTotals: PeriodTotal[]): MonthChange[] {
  const monthlyTotals = periodTotals
    .filter(p => p.periodType === 'monthly')
    .sort((a, b) => a.period.localeCompare(b.period));

  const changes: MonthChange[] = [];

  for (let i = 1; i < monthlyTotals.length; i++) {
    const current = monthlyTotals[i];
    const previous = monthlyTotals[i - 1];

    const debitChange = current.totalDebit - previous.totalDebit;
    const creditChange = current.totalCredit - previous.totalCredit;

    const debitChangePercent = previous.totalDebit > 0 
      ? (debitChange / previous.totalDebit) * 100 
      : 0;
    const creditChangePercent = previous.totalCredit > 0 
      ? (creditChange / previous.totalCredit) * 100 
      : 0;

    changes.push({
      month: current.period,
      previousMonth: previous.period,
      debitChange,
      creditChange,
      debitChangePercent,
      creditChangePercent,
    });
  }

  return changes;
}

/**
 * Find zero balance accounts
 */
function findZeroBalanceAccounts(accountTotals: { account: string; balance: number }[]): string[] {
  return accountTotals
    .filter(a => Math.abs(a.balance) < 0.01)
    .map(a => a.account);
}

/**
 * Find duplicate transactions
 */
function findDuplicates(transactions: Transaction[]): Array<{
  amount: number;
  date: Date;
  description: string;
  count: number;
  transactionIds: string[];
}> {
  const duplicateMap = new Map<string, Transaction[]>();

  transactions.forEach(t => {
    const key = `${t.date.toISOString().split('T')[0]}_${t.description}_${t.debit}_${t.credit}`;
    const existing = duplicateMap.get(key) || [];
    duplicateMap.set(key, [...existing, t]);
  });

  return Array.from(duplicateMap.entries())
    .filter(([_, txns]) => txns.length > 1)
    .map(([_, txns]) => ({
      amount: txns[0].debit + txns[0].credit,
      date: txns[0].date,
      description: txns[0].description,
      count: txns.length,
      transactionIds: txns.map(t => t.id),
    }));
}

/**
 * Generate a summary narrative in plain English
 */
function generateSummaryNarrative(
  transactions: Transaction[],
  tallyResult: TallyResult,
  trendAnalysis: { direction: string; percentage: number },
  topExpenses: CategoryRanking[],
  anomalies: { length: number }
): string {
  const totalTxns = transactions.length;
  const dateRange = getDateRange(transactions);
  const netBalance = tallyResult.netBalance;
  const balanceStatus = tallyResult.isBalanced ? 'balanced' : 'has discrepancies';
  
  let narrative = `Analysis of ${totalTxns} transactions from ${dateRange} reveals a net balance of ${netBalance >= 0 ? 'positive' : 'negative'} ${Math.abs(netBalance).toLocaleString()}. `;
  
  narrative += `The accounts are ${balanceStatus}. `;
  
  if (trendAnalysis.direction !== 'stable') {
    narrative += `Spending trend is ${trendAnalysis.direction} with a ${Math.abs(trendAnalysis.percentage).toFixed(1)}% change over the period. `;
  } else {
    narrative += `Spending remains relatively stable across the analyzed period. `;
  }
  
  if (topExpenses.length > 0) {
    narrative += `The largest expense category is "${topExpenses[0].category}" at ${topExpenses[0].percentage.toFixed(1)}% of total expenses. `;
  }
  
  if (anomalies.length > 0) {
    narrative += `${anomalies.length} anomalous transactions were detected that may warrant review. `;
  }
  
  narrative += `Total debits amount to ${tallyResult.totalDebits.toLocaleString()} against total credits of ${tallyResult.totalCredits.toLocaleString()}.`;
  
  return narrative;
}

/**
 * Get date range string
 */
function getDateRange(transactions: Transaction[]): string {
  if (transactions.length === 0) return 'no data';
  
  const dates = transactions.map(t => t.date.getTime());
  const minDate = new Date(Math.min(...dates));
  const maxDate = new Date(Math.max(...dates));
  
  const format = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  
  return `${format(minDate)} to ${format(maxDate)}`;
}

/**
 * Calculate financial health score (0-100)
 */
function calculateFinancialHealthScore(
  tallyResult: TallyResult,
  anomalyCount: number,
  duplicateCount: number
): number {
  let score = 100;
  
  // Deduct for imbalance
  if (!tallyResult.isBalanced) {
    const discrepancyRatio = tallyResult.discrepancyAmount / 
      Math.max(tallyResult.totalDebits, tallyResult.totalCredits, 1);
    score -= Math.min(30, discrepancyRatio * 100);
  }
  
  // Deduct for anomalies (up to 20 points)
  score -= Math.min(20, anomalyCount * 5);
  
  // Deduct for duplicates (up to 10 points)
  score -= Math.min(10, duplicateCount * 3);
  
  // Deduct if net balance is negative (up to 20 points)
  if (tallyResult.netBalance < 0) {
    const negativeRatio = Math.abs(tallyResult.netBalance) / 
      Math.max(tallyResult.totalCredits, 1);
    score -= Math.min(20, negativeRatio * 50);
  }
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Create empty analysis result
 */
function createEmptyAnalysisResult(): AnalysisResult {
  return {
    trendDirection: 'stable',
    trendPercentage: 0,
    topExpenseCategories: [],
    topRevenueSources: [],
    monthOverMonthChanges: [],
    anomalies: [],
    zeroBalanceAccounts: [],
    duplicates: [],
    summaryNarrative: 'No data available for analysis.',
    financialHealthScore: 0,
  };
}

/**
 * Calculate average
 */
function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Get daily transaction density for heatmap
 */
export function getDailyDensity(transactions: Transaction[]): Array<{
  date: string;
  count: number;
  amount: number;
}> {
  const dailyMap = new Map<string, { count: number; amount: number }>();

  transactions.forEach(t => {
    const dateKey = t.date.toISOString().split('T')[0];
    const existing = dailyMap.get(dateKey) || { count: 0, amount: 0 };
    
    dailyMap.set(dateKey, {
      count: existing.count + 1,
      amount: existing.amount + t.debit + t.credit,
    });
  });

  return Array.from(dailyMap.entries())
    .map(([date, data]) => ({
      date,
      count: data.count,
      amount: data.amount,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get account running balance chart data
 */
export function getAccountBalanceData(
  transactions: Transaction[]
): Array<{ date: string; [account: string]: string | number }> {
  const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
  const accounts = [...new Set(transactions.map(t => t.account))];
  
  const accountBalances: Record<string, number> = {};
  accounts.forEach(a => accountBalances[a] = 0);
  
  const result: Array<{ date: string; [account: string]: string | number }> = [];
  const dateMap = new Map<string, Record<string, number>>();

  sorted.forEach(t => {
    const dateKey = t.date.toISOString().split('T')[0];
    accountBalances[t.account] += t.credit - t.debit;
    
    // Deep copy current balances
    dateMap.set(dateKey, { ...accountBalances });
  });

  dateMap.forEach((balances, date) => {
    const entry: { date: string; [key: string]: string | number } = { date };
    accounts.forEach(account => {
      entry[account] = balances[account];
    });
    result.push(entry);
  });

  return result;
}
