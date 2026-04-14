// AccountTally Pro - Anomaly Detection
// Statistical anomaly detection using standard deviation

import { Transaction, AnomalyInfo } from '@/types';

/**
 * Calculate mean of an array of numbers
 */
function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Calculate standard deviation of an array of numbers
 */
function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  
  const avg = mean(values);
  const squareDiffs = values.map(v => Math.pow(v - avg, 2));
  return Math.sqrt(mean(squareDiffs));
}

/**
 * Detect anomalous transactions (values > 2 standard deviations from mean)
 */
export function detectAnomalies(transactions: Transaction[]): AnomalyInfo[] {
  if (transactions.length < 3) return []; // Need minimum data for statistical analysis

  const amounts = transactions.map(t => t.debit + t.credit);
  const avg = mean(amounts);
  const stdDev = standardDeviation(amounts);
  
  // If standard deviation is very small, no meaningful anomalies
  if (stdDev < 0.01) return [];

  const anomalies: AnomalyInfo[] = [];
  const threshold = 2; // 2 standard deviations

  transactions.forEach(t => {
    const amount = t.debit + t.credit;
    const deviation = Math.abs(amount - avg) / stdDev;
    
    if (deviation > threshold) {
      anomalies.push({
        transactionId: t.id,
        date: t.date,
        account: t.account,
        amount,
        deviation,
        reason: amount > avg 
          ? `Amount ${amount.toFixed(2)} is ${deviation.toFixed(1)} standard deviations above average`
          : `Amount ${amount.toFixed(2)} is ${deviation.toFixed(1)} standard deviations below average`,
      });
    }
  });

  return anomalies.sort((a, b) => b.deviation - a.deviation);
}

/**
 * Get statistics summary for a set of values
 */
export function getStatisticsSummary(values: number[]): {
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDev: number;
  quartile25: number;
  quartile75: number;
} {
  if (values.length === 0) {
    return {
      min: 0,
      max: 0,
      mean: 0,
      median: 0,
      stdDev: 0,
      quartile25: 0,
      quartile75: 0,
    };
  }

  const sorted = [...values].sort((a, b) => a - b);
  
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: mean(values),
    median: percentile(sorted, 50),
    stdDev: standardDeviation(values),
    quartile25: percentile(sorted, 25),
    quartile75: percentile(sorted, 75),
  };
}

/**
 * Calculate percentile value
 */
function percentile(sortedValues: number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  
  const index = (p / 100) * (sortedValues.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  
  if (lower === upper) return sortedValues[lower];
  
  // Linear interpolation
  return sortedValues[lower] + (index - lower) * (sortedValues[upper] - sortedValues[lower]);
}

/**
 * Detect outliers using IQR method
 */
export function detectOutliersIQR(transactions: Transaction[]): Transaction[] {
  const amounts = transactions.map(t => t.debit + t.credit);
  const sorted = [...amounts].sort((a, b) => a - b);
  
  const q1 = percentile(sorted, 25);
  const q3 = percentile(sorted, 75);
  const iqr = q3 - q1;
  
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  
  return transactions.filter(t => {
    const amount = t.debit + t.credit;
    return amount < lowerBound || amount > upperBound;
  });
}

/**
 * Calculate z-score for a value
 */
export function zScore(value: number, values: number[]): number {
  const avg = mean(values);
  const stdDev = standardDeviation(values);
  
  if (stdDev === 0) return 0;
  return (value - avg) / stdDev;
}
