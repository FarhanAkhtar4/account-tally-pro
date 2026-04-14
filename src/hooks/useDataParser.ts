// AccountTally Pro - Data Parser Hook
// Handles parsing of CSV, XLSX, XLS, and JSON files

import { useCallback } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { 
  Transaction, 
  ParsedData, 
  ColumnType, 
  FileFormat, 
  ParseError,
  ColumnMapping 
} from '@/types';
import { parseDate, generateId, parseNumber } from '@/utils/formatters';

// Default column mapping for auto-detection
const COLUMN_PATTERNS: Record<ColumnType, RegExp[]> = {
  date: [/date/i, /dt/i, /transaction_date/i, /trans_date/i, /posted/i],
  account: [/account/i, /acct/i, /account_name/i, /acct_name/i, /account_no/i],
  description: [/description/i, /desc/i, /narration/i, /memo/i, /details/i, /particulars/i],
  category: [/category/i, /cat/i, /type/i, /class/i, /group/i],
  debit: [/debit/i, /dr/i, /withdrawal/i, /withdraw/i, /out/i, /payment/i],
  credit: [/credit/i, /cr/i, /deposit/i, /receipt/i, /in/i, /received/i],
  balance: [/balance/i, /bal/i, /running_balance/i, /closing_balance/i],
  unknown: [],
};

/**
 * Detect column type from sample values
 */
function detectTypeFromValues(
  column: string, 
  data: Record<string, unknown>[]
): ColumnType {
  const sampleValues = data.slice(0, 10).map((row) => row[column]);

  // Check for dates
  if (sampleValues.some((v) => {
    if (v instanceof Date) return true;
    if (typeof v === 'string') {
      const parsed = parseDate(v);
      return parsed !== null;
    }
    return false;
  })) {
    return 'date';
  }

  // Check for numbers
  const numericValues = sampleValues.filter((v) => {
    const num = parseNumber(v);
    return !isNaN(num) && num !== 0;
  });

  if (numericValues.length > sampleValues.length * 0.5) {
    // Could be debit, credit, or balance - check column name hints
    const colLower = column.toLowerCase();
    if (colLower.includes('debit') || colLower.includes('dr')) return 'debit';
    if (colLower.includes('credit') || colLower.includes('cr')) return 'credit';
    if (colLower.includes('balance') || colLower.includes('bal')) return 'balance';
    
    // Default first numeric column to debit, second to credit
    return 'debit';
  }

  // Default text columns
  const textValues = sampleValues.filter((v) => typeof v === 'string' && v.length > 0);
  if (textValues.length > sampleValues.length * 0.5) {
    const colLower = column.toLowerCase();
    if (colLower.includes('account') || colLower.includes('acct')) return 'account';
    if (colLower.includes('category') || colLower.includes('cat')) return 'category';
    return 'description';
  }

  return 'unknown';
}

/**
 * Detect column types based on headers and data
 */
function detectColumnTypes(
  columns: string[], 
  data: Record<string, unknown>[]
): Record<string, ColumnType> {
  const types: Record<string, ColumnType> = {};

  columns.forEach((column) => {
    let detectedType: ColumnType = 'unknown';

    // Check patterns
    for (const [type, patterns] of Object.entries(COLUMN_PATTERNS)) {
      if (type === 'unknown') continue;
      
      for (const pattern of patterns) {
        if (pattern.test(column)) {
          detectedType = type as ColumnType;
          break;
        }
      }
      if (detectedType !== 'unknown') break;
    }

    // If not found by pattern, check data values
    if (detectedType === 'unknown' && data.length > 0) {
      detectedType = detectTypeFromValues(column, data);
    }

    types[column] = detectedType;
  });

  return types;
}

/**
 * Convert raw data to transactions
 */
function convertToTransactions(
  data: Record<string, unknown>[],
  columns: string[],
  columnTypes: Record<string, ColumnType>
): { transactions: Transaction[]; errors: ParseError[] } {
  const transactions: Transaction[] = [];
  const errors: ParseError[] = [];

  // Find columns by type
  const findColumn = (type: ColumnType): string | undefined => 
    columns.find((col) => columnTypes[col] === type);

  const dateCol = findColumn('date');
  const accountCol = findColumn('account');
  const descCol = findColumn('description');
  const categoryCol = findColumn('category');
  const debitCol = findColumn('debit');
  const creditCol = findColumn('credit');

  data.forEach((row, index) => {
    try {
      // Parse date
      let date: Date;
      const dateValue = dateCol ? row[dateCol] : undefined;
      if (dateValue instanceof Date) {
        date = dateValue;
      } else if (typeof dateValue === 'string') {
        const parsed = parseDate(dateValue);
        date = parsed || new Date();
        if (!parsed) {
          errors.push({
            row: index + 1,
            column: dateCol || 'date',
            message: 'Could not parse date',
            value: dateValue,
          });
        }
      } else {
        date = new Date();
        errors.push({
          row: index + 1,
          column: 'date',
          message: 'Missing date value',
          value: dateValue,
        });
      }

      const transaction: Transaction = {
        id: generateId(),
        date,
        account: String(accountCol ? row[accountCol] || 'Unknown' : 'Unknown'),
        description: String(descCol ? row[descCol] || '' : ''),
        category: String(categoryCol ? row[categoryCol] || 'Uncategorized' : 'Uncategorized'),
        debit: parseNumber(debitCol ? row[debitCol] : 0),
        credit: parseNumber(creditCol ? row[creditCol] : 0),
      };

      transactions.push(transaction);
    } catch (error) {
      errors.push({
        row: index + 1,
        column: 'all',
        message: `Failed to parse row: ${error instanceof Error ? error.message : 'Unknown error'}`,
        value: row,
      });
    }
  });

  return { transactions, errors };
}

/**
 * Create an error result
 */
function createErrorResult(message: string): ParsedData {
  return {
    transactions: [],
    columns: [],
    rowCount: 0,
    columnTypes: {},
    errors: [{ row: 0, column: 'file', message, value: null }],
    detectedFormat: 'unknown',
  };
}

export function useDataParser() {
  /**
   * Parse CSV file
   */
  const parseCSV = useCallback((file: File): Promise<ParsedData> => {
    return new Promise((resolve) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        complete: (results) => {
          const columns = results.meta.fields || [];
          const columnTypes = detectColumnTypes(columns, results.data as Record<string, unknown>[]);
          const { transactions, errors } = convertToTransactions(
            results.data as Record<string, unknown>[],
            columns,
            columnTypes
          );

          resolve({
            transactions,
            columns,
            rowCount: results.data.length,
            columnTypes,
            errors,
            detectedFormat: 'csv',
          });
        },
        error: (error) => {
          resolve(createErrorResult(`CSV parsing error: ${error.message}`));
        },
      });
    });
  }, []);

  /**
   * Parse Excel file
   */
  const parseExcel = useCallback((file: File): Promise<ParsedData> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(sheet, { raw: false }) as Record<string, unknown>[];
          
          const columns = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
          const columnTypes = detectColumnTypes(columns, jsonData);
          const { transactions, errors } = convertToTransactions(jsonData, columns, columnTypes);

          resolve({
            transactions,
            columns,
            rowCount: jsonData.length,
            columnTypes,
            errors,
            detectedFormat: file.name.endsWith('.xls') ? 'xls' : 'xlsx',
          });
        } catch (error) {
          resolve(createErrorResult(`Excel parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      };

      reader.onerror = () => {
        resolve(createErrorResult('Failed to read file'));
      };

      reader.readAsArrayBuffer(file);
    });
  }, []);

  /**
   * Parse JSON file
   */
  const parseJSON = useCallback((file: File): Promise<ParsedData> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const jsonData = JSON.parse(content);
          const dataArray = Array.isArray(jsonData) ? jsonData : [jsonData];
          
          const columns = dataArray.length > 0 ? Object.keys(dataArray[0]) : [];
          const columnTypes = detectColumnTypes(columns, dataArray);
          const { transactions, errors } = convertToTransactions(dataArray, columns, columnTypes);

          resolve({
            transactions,
            columns,
            rowCount: dataArray.length,
            columnTypes,
            errors,
            detectedFormat: 'json',
          });
        } catch (error) {
          resolve(createErrorResult(`JSON parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      };

      reader.onerror = () => {
        resolve(createErrorResult('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }, []);

  /**
   * Parse a file based on its type
   */
  const parseFile = useCallback(async (file: File): Promise<ParsedData> => {
    const extension = file.name.split('.').pop()?.toLowerCase() as FileFormat;
    
    try {
      switch (extension) {
        case 'csv':
          return parseCSV(file);
        case 'xlsx':
        case 'xls':
          return parseExcel(file);
        case 'json':
          return parseJSON(file);
        default:
          return createErrorResult(`Unsupported file format: ${extension}`);
      }
    } catch (error) {
      return createErrorResult(
        `Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }, [parseCSV, parseExcel, parseJSON]);

  /**
   * Apply column mapping to transactions
   */
  const applyColumnMapping = useCallback((
    data: Record<string, unknown>[],
    mapping: ColumnMapping
  ): Transaction[] => {
    return data.map(() => ({
      id: generateId(),
      date: parseDate(String(data[0]?.[mapping.date] || '')) || new Date(),
      account: String(data[0]?.[mapping.account] || 'Unknown'),
      description: String(data[0]?.[mapping.description] || ''),
      category: String(data[0]?.[mapping.category] || 'Uncategorized'),
      debit: parseNumber(data[0]?.[mapping.debit]),
      credit: parseNumber(data[0]?.[mapping.credit]),
    }));
  }, []);

  return {
    parseFile,
    applyColumnMapping,
    detectColumnTypes,
  };
}
