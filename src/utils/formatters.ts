// AccountTally Pro - Formatting Utilities

import { Currency, DateFormat } from '@/types';

// Currency symbols mapping
const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CNY: '¥',
};

// Currency decimal places (some currencies don't use decimals)
const CURRENCY_DECIMALS: Record<Currency, number> = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  INR: 2,
  JPY: 0,
  CAD: 2,
  AUD: 2,
  CNY: 2,
};

/**
 * Format a number as currency
 */
export function formatCurrency(
  amount: number,
  currency: Currency = 'USD',
  showSymbol: boolean = true
): string {
  const decimals = CURRENCY_DECIMALS[currency];
  const symbol = CURRENCY_SYMBOLS[currency];
  
  const formattedNumber = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  
  const prefix = amount < 0 ? '-' : '';
  const currencyPrefix = showSymbol ? symbol : '';
  
  return `${prefix}${currencyPrefix}${formattedNumber}`;
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(num: number, decimals: number = 2): string {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format a percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * Format a date according to the specified format
 */
export function formatDate(date: Date | string, format: DateFormat = 'YYYY-MM-DD'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  
  switch (format) {
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD-MM-YYYY':
      return `${day}-${month}-${year}`;
    default:
      return `${year}-${month}-${day}`;
  }
}

/**
 * Format date for display (readable format)
 */
export function formatDateLong(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format date for month/year display
 */
export function formatMonthYear(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });
}

/**
 * Parse a date string into a Date object
 * Handles multiple formats: ISO, DD/MM/YYYY, MM/DD/YYYY, DD-MM-YYYY
 */
export function parseDate(dateStr: string): Date | null {
  if (!dateStr || typeof dateStr !== 'string') {
    return null;
  }
  
  // Trim and clean the string
  const cleaned = dateStr.trim();
  
  // Try ISO format first (YYYY-MM-DD)
  const isoDate = new Date(cleaned);
  if (!isNaN(isoDate.getTime())) {
    return isoDate;
  }
  
  // Try DD/MM/YYYY or MM/DD/YYYY
  const parts = cleaned.split(/[\/\-\.]/);
  if (parts.length === 3) {
    const [first, second, third] = parts.map(Number);
    
    // Check if it's DD/MM/YYYY (day > 12 or first > 12 but second <= 12)
    if (first > 12 && second <= 12) {
      return new Date(third, second - 1, first);
    }
    // Check if it's MM/DD/YYYY (second > 12)
    if (second > 12 && first <= 12) {
      return new Date(third, first - 1, second);
    }
    // Default assumption: MM/DD/YYYY
    if (first <= 12) {
      return new Date(third, first - 1, second);
    }
    // Try as DD/MM/YYYY
    return new Date(third, second - 1, first);
  }
  
  return null;
}

/**
 * Get the period string for grouping
 */
export function getPeriodString(date: Date, periodType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'): string {
  const year = date.getFullYear();
  const month = date.getMonth();
  const week = getWeekNumber(date);
  
  switch (periodType) {
    case 'daily':
      return formatDate(date, 'YYYY-MM-DD');
    case 'weekly':
      return `${year}-W${String(week).padStart(2, '0')}`;
    case 'monthly':
      return `${year}-${String(month + 1).padStart(2, '0')}`;
    case 'quarterly':
      const quarter = Math.floor(month / 3) + 1;
      return `${year}-Q${quarter}`;
    case 'yearly':
      return String(year);
    default:
      return formatDate(date, 'YYYY-MM-DD');
  }
}

/**
 * Get week number of the year
 */
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

/**
 * Format large numbers with abbreviations (K, M, B)
 */
export function formatLargeNumber(num: number): string {
  if (Math.abs(num) >= 1e9) {
    return `${(num / 1e9).toFixed(1)}B`;
  }
  if (Math.abs(num) >= 1e6) {
    return `${(num / 1e6).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 1e3) {
    return `${(num / 1e3).toFixed(1)}K`;
  }
  return formatNumber(num);
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Safely parse a number from various formats
 */
export function parseNumber(value: unknown): number {
  if (typeof value === 'number') {
    return isNaN(value) ? 0 : value;
  }
  if (typeof value === 'string') {
    // Remove currency symbols, commas, and spaces
    const cleaned = value.replace(/[^0-9.\-+]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOLS[currency];
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}
