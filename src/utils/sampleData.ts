// AccountTally Pro - Sample Data for Testing and Demo

import { Transaction } from '@/types';
import { generateId } from './formatters';

// Sample transactions spanning 6 months with various categories
export const sampleTransactions: Omit<Transaction, 'id'>[] = [
  // January 2024
  { date: new Date('2024-01-05'), account: 'Cash', description: 'Office Supplies', category: 'Operations', debit: 1500, credit: 0 },
  { date: new Date('2024-01-10'), account: 'Bank', description: 'Client Payment - Acme Corp', category: 'Revenue', debit: 0, credit: 45000 },
  { date: new Date('2024-01-15'), account: 'Cash', description: 'Software License', category: 'Technology', debit: 3200, credit: 0 },
  { date: new Date('2024-01-20'), account: 'Bank', description: 'Salary Disbursement', category: 'Payroll', debit: 28000, credit: 0 },
  { date: new Date('2024-01-25'), account: 'Bank', description: 'Consulting Revenue', category: 'Revenue', debit: 0, credit: 18000 },
  { date: new Date('2024-01-28'), account: 'Cash', description: 'Travel Expenses', category: 'Operations', debit: 750, credit: 0 },
  
  // February 2024
  { date: new Date('2024-02-03'), account: 'Bank', description: 'Equipment Purchase', category: 'Assets', debit: 12000, credit: 0 },
  { date: new Date('2024-02-08'), account: 'Bank', description: 'Client Payment - Beta Ltd', category: 'Revenue', debit: 0, credit: 32000 },
  { date: new Date('2024-02-12'), account: 'Cash', description: 'Marketing Campaign', category: 'Marketing', debit: 4500, credit: 0 },
  { date: new Date('2024-02-15'), account: 'Bank', description: 'Service Revenue', category: 'Revenue', debit: 0, credit: 15000 },
  { date: new Date('2024-02-20'), account: 'Cash', description: 'Office Rent', category: 'Operations', debit: 3500, credit: 0 },
  { date: new Date('2024-02-25'), account: 'Bank', description: 'Product Sales', category: 'Revenue', debit: 0, credit: 22000 },
  
  // March 2024
  { date: new Date('2024-03-02'), account: 'Cash', description: 'Utilities', category: 'Operations', debit: 800, credit: 0 },
  { date: new Date('2024-03-05'), account: 'Bank', description: 'Client Payment - Gamma Inc', category: 'Revenue', debit: 0, credit: 28000 },
  { date: new Date('2024-03-10'), account: 'Cash', description: 'Hardware Purchase', category: 'Technology', debit: 5500, credit: 0 },
  { date: new Date('2024-03-15'), account: 'Bank', description: 'Consulting Fee', category: 'Revenue', debit: 0, credit: 12000 },
  { date: new Date('2024-03-20'), account: 'Cash', description: 'Employee Training', category: 'Payroll', debit: 2000, credit: 0 },
  { date: new Date('2024-03-25'), account: 'Bank', description: 'Subscription Revenue', category: 'Revenue', debit: 0, credit: 8500 },
  { date: new Date('2024-03-28'), account: 'Cash', description: 'Insurance Premium', category: 'Operations', debit: 1500, credit: 0 },
  
  // April 2024
  { date: new Date('2024-04-02'), account: 'Bank', description: 'Client Payment - Delta Co', category: 'Revenue', debit: 0, credit: 35000 },
  { date: new Date('2024-04-05'), account: 'Cash', description: 'Cloud Services', category: 'Technology', debit: 2800, credit: 0 },
  { date: new Date('2024-04-10'), account: 'Bank', description: 'Maintenance Revenue', category: 'Revenue', debit: 0, credit: 9500 },
  { date: new Date('2024-04-15'), account: 'Cash', description: 'Legal Fees', category: 'Operations', debit: 3200, credit: 0 },
  { date: new Date('2024-04-20'), account: 'Bank', description: 'Support Contract', category: 'Revenue', debit: 0, credit: 14000 },
  { date: new Date('2024-04-25'), account: 'Cash', description: 'Office Supplies', category: 'Operations', debit: 650, credit: 0 },
  { date: new Date('2024-04-28'), account: 'Bank', description: 'Licensing Revenue', category: 'Revenue', debit: 0, credit: 18000 },
  
  // May 2024
  { date: new Date('2024-05-03'), account: 'Cash', description: 'Marketing Materials', category: 'Marketing', debit: 2200, credit: 0 },
  { date: new Date('2024-05-08'), account: 'Bank', description: 'Client Payment - Epsilon LLC', category: 'Revenue', debit: 0, credit: 42000 },
  { date: new Date('2024-05-12'), account: 'Cash', description: 'Equipment Maintenance', category: 'Operations', debit: 1800, credit: 0 },
  { date: new Date('2024-05-15'), account: 'Bank', description: 'Training Revenue', category: 'Revenue', debit: 0, credit: 7500 },
  { date: new Date('2024-05-20'), account: 'Cash', description: 'Software Subscriptions', category: 'Technology', debit: 4500, credit: 0 },
  { date: new Date('2024-05-25'), account: 'Bank', description: 'Project Revenue', category: 'Revenue', debit: 0, credit: 25000 },
  { date: new Date('2024-05-28'), account: 'Cash', description: 'Travel Reimbursement', category: 'Operations', debit: 1200, credit: 0 },
  
  // June 2024
  { date: new Date('2024-06-02'), account: 'Bank', description: 'Client Payment - Zeta Corp', category: 'Revenue', debit: 0, credit: 38000 },
  { date: new Date('2024-06-05'), account: 'Cash', description: 'Network Infrastructure', category: 'Technology', debit: 8500, credit: 0 },
  { date: new Date('2024-06-10'), account: 'Bank', description: 'Recurring Revenue', category: 'Revenue', debit: 0, credit: 16500 },
  { date: new Date('2024-06-15'), account: 'Cash', description: 'Team Building', category: 'Payroll', debit: 1500, credit: 0 },
  { date: new Date('2024-06-20'), account: 'Bank', description: 'Implementation Revenue', category: 'Revenue', debit: 0, credit: 32000 },
  { date: new Date('2024-06-25'), account: 'Cash', description: 'Stationery', category: 'Operations', debit: 350, credit: 0 },
  { date: new Date('2024-06-28'), account: 'Bank', description: 'Support Revenue', category: 'Revenue', debit: 0, credit: 11000 },
  
  // Additional transactions for anomaly detection testing
  { date: new Date('2024-06-30'), account: 'Bank', description: 'Large Equipment Purchase', category: 'Assets', debit: 125000, credit: 0 }, // Anomaly - unusually large
  { date: new Date('2024-06-30'), account: 'Bank', description: 'Large Equipment Purchase', category: 'Assets', debit: 125000, credit: 0 }, // Duplicate
];

/**
 * Get sample transactions with IDs
 */
export function getSampleTransactions(): Transaction[] {
  return sampleTransactions.map(t => ({
    ...t,
    id: generateId(),
  }));
}

/**
 * Get sample data as CSV string
 */
export function getSampleCSV(): string {
  const header = 'Date,Account,Description,Category,Debit,Credit';
  const rows = sampleTransactions.map(t => {
    const dateStr = t.date.toISOString().split('T')[0];
    return `${dateStr},${t.account},${t.description},${t.category},${t.debit},${t.credit}`;
  });
  return [header, ...rows].join('\n');
}

/**
 * Get sample data as JSON string
 */
export function getSampleJSON(): string {
  const data = sampleTransactions.map(t => ({
    ...t,
    date: t.date.toISOString().split('T')[0],
  }));
  return JSON.stringify(data, null, 2);
}
