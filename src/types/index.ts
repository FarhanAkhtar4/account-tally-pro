// AccountTally Pro - Type Definitions

export interface Transaction {
  id: string;
  date: Date;
  account: string;
  description: string;
  category: string;
  debit: number;
  credit: number;
  balance?: number;
  isAnomaly?: boolean;
  isDuplicate?: boolean;
  hasDiscrepancy?: boolean;
}

export interface ParsedData {
  transactions: Transaction[];
  columns: string[];
  rowCount: number;
  columnTypes: Record<string, ColumnType>;
  errors: ParseError[];
  detectedFormat: FileFormat;
}

export type ColumnType = 'date' | 'account' | 'description' | 'category' | 'debit' | 'credit' | 'balance' | 'unknown';

export type FileFormat = 'csv' | 'xlsx' | 'xls' | 'json' | 'unknown';

export interface ParseError {
  row: number;
  column: string;
  message: string;
  value: unknown;
}

export interface ColumnMapping {
  date: string;
  account: string;
  description: string;
  category: string;
  debit: string;
  credit: string;
  balance?: string;
}

export interface TallyResult {
  totalDebits: number;
  totalCredits: number;
  netBalance: number;
  isBalanced: boolean;
  discrepancyAmount: number;
  accountTotals: AccountTotal[];
  categoryTotals: CategoryTotal[];
  periodTotals: PeriodTotal[];
  runningBalances: RunningBalance[];
  discrepancies: Discrepancy[];
}

export interface AccountTotal {
  account: string;
  totalDebit: number;
  totalCredit: number;
  balance: number;
  transactionCount: number;
}

export interface CategoryTotal {
  category: string;
  totalDebit: number;
  totalCredit: number;
  balance: number;
  transactionCount: number;
  percentage: number;
}

export interface PeriodTotal {
  period: string;
  periodType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  totalDebit: number;
  totalCredit: number;
  netFlow: number;
  transactionCount: number;
  startDate: Date;
  endDate: Date;
}

export interface RunningBalance {
  date: Date;
  account: string;
  balance: number;
  cumulativeDebit: number;
  cumulativeCredit: number;
}

export interface Discrepancy {
  transactionId: string;
  type: 'balance_mismatch' | 'duplicate' | 'anomaly' | 'zero_balance';
  severity: 'low' | 'medium' | 'high';
  message: string;
  details: Record<string, unknown>;
}

export interface AnalysisResult {
  trendDirection: 'increasing' | 'decreasing' | 'stable';
  trendPercentage: number;
  topExpenseCategories: CategoryRanking[];
  topRevenueSources: CategoryRanking[];
  monthOverMonthChanges: MonthChange[];
  anomalies: AnomalyInfo[];
  zeroBalanceAccounts: string[];
  duplicates: DuplicateGroup[];
  summaryNarrative: string;
  financialHealthScore: number;
}

export interface CategoryRanking {
  category: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface MonthChange {
  month: string;
  previousMonth: string;
  debitChange: number;
  creditChange: number;
  debitChangePercent: number;
  creditChangePercent: number;
}

export interface AnomalyInfo {
  transactionId: string;
  date: Date;
  account: string;
  amount: number;
  deviation: number;
  reason: string;
}

export interface DuplicateGroup {
  amount: number;
  date: Date;
  description: string;
  count: number;
  transactionIds: string[];
}

export interface KPI {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'stable';
  icon: string;
}

export interface Settings {
  companyName: string;
  companyLogo: string | null;
  currency: Currency;
  dateFormat: DateFormat;
  fiscalYearStart: number;
  theme: 'light' | 'dark' | 'system';
  columnMappingPresets: ColumnMappingPreset[];
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'CAD' | 'AUD' | 'CNY';

export type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD-MM-YYYY';

export interface ColumnMappingPreset {
  id: string;
  name: string;
  mapping: ColumnMapping;
}

export interface AppState {
  // Data
  transactions: Transaction[];
  parsedData: ParsedData | null;
  tallyResult: TallyResult | null;
  analysisResult: AnalysisResult | null;
  
  // UI State
  currentStep: number;
  isLoading: boolean;
  
  // Column Mapping
  columnMapping: ColumnMapping | null;
  needsMapping: boolean;
  
  // Settings
  settings: Settings;
  
  // Actions
  setTransactions: (transactions: Transaction[]) => void;
  setParsedData: (data: ParsedData | null) => void;
  setTallyResult: (result: TallyResult | null) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setCurrentStep: (step: number) => void;
  setIsLoading: (loading: boolean) => void;
  setColumnMapping: (mapping: ColumnMapping | null) => void;
  setNeedsMapping: (needs: boolean) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  resetAll: () => void;
}

export interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

export interface HeatmapData {
  date: string;
  count: number;
  amount: number;
}
