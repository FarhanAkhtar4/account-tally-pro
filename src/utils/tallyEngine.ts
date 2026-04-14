// AccountTally Pro - Tally Engine
// Core calculation engine for account reconciliation and tallying

import { 
  Transaction, 
  TallyResult, 
  AccountTotal, 
  CategoryTotal, 
  PeriodTotal, 
  RunningBalance,
  Discrepancy 
} from '@/types';
import { getPeriodString, generateId } from './formatters';

/**
 * Main tally function - calculates all totals and verifies double-entry
 */
export function calculateTally(transactions: Transaction[]): TallyResult {
  if (!transactions || transactions.length === 0) {
    return createEmptyTallyResult();
  }

  // Calculate totals
  const totalDebits = sumField(transactions, 'debit');
  const totalCredits = sumField(transactions, 'credit');
  const netBalance = totalCredits - totalDebits;
  
  // Double-entry verification
  const isBalanced = Math.abs(netBalance) < 0.01; // Allow for floating point precision
  const discrepancyAmount = Math.abs(netBalance);

  // Calculate account totals
  const accountTotals = calculateAccountTotals(transactions);
  
  // Calculate category totals
  const categoryTotals = calculateCategoryTotals(transactions);
  
  // Calculate period totals
  const periodTotals = calculatePeriodTotals(transactions, 'monthly');
  
  // Calculate running balances
  const runningBalances = calculateRunningBalances(transactions);
  
  // Detect discrepancies
  const discrepancies = detectDiscrepancies(transactions, accountTotals);

  return {
    totalDebits,
    totalCredits,
    netBalance,
    isBalanced,
    discrepancyAmount,
    accountTotals,
    categoryTotals,
    periodTotals,
    runningBalances,
    discrepancies,
  };
}

/**
 * Sum a field across all transactions
 */
function sumField(transactions: Transaction[], field: 'debit' | 'credit'): number {
  return transactions.reduce((sum, t) => sum + (t[field] || 0), 0);
}

/**
 * Calculate totals per account
 */
function calculateAccountTotals(transactions: Transaction[]): AccountTotal[] {
  const accountMap = new Map<string, { debit: number; credit: number; count: number }>();

  transactions.forEach(t => {
    const existing = accountMap.get(t.account) || { debit: 0, credit: 0, count: 0 };
    accountMap.set(t.account, {
      debit: existing.debit + (t.debit || 0),
      credit: existing.credit + (t.credit || 0),
      count: existing.count + 1,
    });
  });

  return Array.from(accountMap.entries())
    .map(([account, data]) => ({
      account,
      totalDebit: data.debit,
      totalCredit: data.credit,
      balance: data.credit - data.debit,
      transactionCount: data.count,
    }))
    .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));
}

/**
 * Calculate totals per category
 */
function calculateCategoryTotals(transactions: Transaction[]): CategoryTotal[] {
  const categoryMap = new Map<string, { debit: number; credit: number; count: number }>();
  let totalAmount = 0;

  transactions.forEach(t => {
    const amount = (t.debit || 0) + (t.credit || 0);
    totalAmount += amount;
    
    const existing = categoryMap.get(t.category) || { debit: 0, credit: 0, count: 0 };
    categoryMap.set(t.category, {
      debit: existing.debit + (t.debit || 0),
      credit: existing.credit + (t.credit || 0),
      count: existing.count + 1,
    });
  });

  return Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      totalDebit: data.debit,
      totalCredit: data.credit,
      balance: data.credit - data.debit,
      transactionCount: data.count,
      percentage: totalAmount > 0 ? ((data.debit + data.credit) / totalAmount) * 100 : 0,
    }))
    .sort((a, b) => (b.totalDebit + b.totalCredit) - (a.totalDebit + a.totalCredit));
}

/**
 * Calculate period totals
 */
function calculatePeriodTotals(
  transactions: Transaction[], 
  periodType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
): PeriodTotal[] {
  const periodMap = new Map<string, { 
    debit: number; 
    credit: number; 
    count: number; 
    dates: Date[];
  }>();

  transactions.forEach(t => {
    const period = getPeriodString(t.date, periodType);
    const existing = periodMap.get(period) || { debit: 0, credit: 0, count: 0, dates: [] };
    
    periodMap.set(period, {
      debit: existing.debit + (t.debit || 0),
      credit: existing.credit + (t.credit || 0),
      count: existing.count + 1,
      dates: [...existing.dates, t.date],
    });
  });

  return Array.from(periodMap.entries())
    .map(([period, data]) => {
      const sortedDates = data.dates.sort((a, b) => a.getTime() - b.getTime());
      return {
        period,
        periodType,
        totalDebit: data.debit,
        totalCredit: data.credit,
        netFlow: data.credit - data.debit,
        transactionCount: data.count,
        startDate: sortedDates[0],
        endDate: sortedDates[sortedDates.length - 1],
      };
    })
    .sort((a, b) => a.period.localeCompare(b.period));
}

/**
 * Calculate running balances over time
 */
function calculateRunningBalances(transactions: Transaction[]): RunningBalance[] {
  // Sort by date
  const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
  
  const accountRunningTotals = new Map<string, { debit: number; credit: number }>();
  const results: RunningBalance[] = [];

  sorted.forEach(t => {
    const existing = accountRunningTotals.get(t.account) || { debit: 0, credit: 0 };
    const newDebit = existing.debit + (t.debit || 0);
    const newCredit = existing.credit + (t.credit || 0);
    
    accountRunningTotals.set(t.account, { debit: newDebit, credit: newCredit });
    
    results.push({
      date: t.date,
      account: t.account,
      balance: newCredit - newDebit,
      cumulativeDebit: newDebit,
      cumulativeCredit: newCredit,
    });
  });

  return results;
}

/**
 * Detect discrepancies in transactions
 */
function detectDiscrepancies(
  transactions: Transaction[], 
  accountTotals: AccountTotal[]
): Discrepancy[] {
  const discrepancies: Discrepancy[] = [];

  // Check for unbalanced accounts
  accountTotals.forEach(at => {
    if (Math.abs(at.balance) > 0.01 && at.transactionCount > 0) {
      discrepancies.push({
        transactionId: generateId(),
        type: 'balance_mismatch',
        severity: Math.abs(at.balance) > 10000 ? 'high' : Math.abs(at.balance) > 1000 ? 'medium' : 'low',
        message: `Account "${at.account}" has an unbalanced total of ${at.balance.toFixed(2)}`,
        details: {
          account: at.account,
          balance: at.balance,
          totalDebit: at.totalDebit,
          totalCredit: at.totalCredit,
        },
      });
    }
  });

  // Check for zero-amount transactions
  transactions.forEach(t => {
    if (t.debit === 0 && t.credit === 0) {
      discrepancies.push({
        transactionId: t.id,
        type: 'zero_balance',
        severity: 'low',
        message: `Transaction has zero value on ${t.date.toISOString().split('T')[0]}`,
        details: {
          date: t.date,
          description: t.description,
        },
      });
    }
  });

  // Check for duplicate transactions
  const duplicates = detectDuplicates(transactions);
  duplicates.forEach(dup => {
    discrepancies.push({
      transactionId: dup.transactionIds[0],
      type: 'duplicate',
      severity: 'medium',
      message: `Duplicate transaction found: ${dup.description} (${dup.count} occurrences)`,
      details: {
        amount: dup.amount,
        date: dup.date,
        count: dup.count,
        transactionIds: dup.transactionIds,
      },
    });
  });

  return discrepancies;
}

/**
 * Detect duplicate transactions
 */
function detectDuplicates(transactions: Transaction[]): Array<{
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
 * Create empty tally result
 */
function createEmptyTallyResult(): TallyResult {
  return {
    totalDebits: 0,
    totalCredits: 0,
    netBalance: 0,
    isBalanced: true,
    discrepancyAmount: 0,
    accountTotals: [],
    categoryTotals: [],
    periodTotals: [],
    runningBalances: [],
    discrepancies: [],
  };
}

/**
 * Group transactions by period
 */
export function groupByPeriod(
  transactions: Transaction[], 
  periodType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
): Map<string, Transaction[]> {
  const groups = new Map<string, Transaction[]>();
  
  transactions.forEach(t => {
    const period = getPeriodString(t.date, periodType);
    const existing = groups.get(period) || [];
    groups.set(period, [...existing, t]);
  });

  return groups;
}

/**
 * Calculate monthly comparison data for charts
 */
export function calculateMonthlyComparison(periodTotals: PeriodTotal[]): Array<{
  month: string;
  debit: number;
  credit: number;
  netFlow: number;
}> {
  return periodTotals
    .filter(p => p.periodType === 'monthly')
    .map(p => ({
      month: p.period,
      debit: p.totalDebit,
      credit: p.totalCredit,
      netFlow: p.netFlow,
    }));
}

/**
 * Get waterfall chart data for cash flow
 */
export function calculateWaterfallData(transactions: Transaction[]): Array<{
  name: string;
  amount: number;
  type: 'income' | 'expense' | 'total';
}> {
  const sorted = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
  const monthlyData = new Map<string, { income: number; expense: number }>();

  sorted.forEach(t => {
    const monthKey = getPeriodString(t.date, 'monthly');
    const existing = monthlyData.get(monthKey) || { income: 0, expense: 0 };
    
    monthlyData.set(monthKey, {
      income: existing.income + (t.credit || 0),
      expense: existing.expense + (t.debit || 0),
    });
  });

  const result: Array<{ name: string; amount: number; type: 'income' | 'expense' | 'total' }> = [];
  let runningTotal = 0;

  Array.from(monthlyData.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([month, data]) => {
      result.push({
        name: `${month} Income`,
        amount: data.income,
        type: 'income',
      });
      result.push({
        name: `${month} Expense`,
        amount: -data.expense,
        type: 'expense',
      });
      runningTotal += data.income - data.expense;
    });

  result.push({
    name: 'Final Balance',
    amount: runningTotal,
    type: 'total',
  });

  return result;
}
