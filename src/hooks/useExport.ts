// AccountTally Pro - Export Hook
// Handles Excel and Word document generation

import { useCallback } from 'react';
import * as XLSX from 'xlsx';
import { 
  Document, 
  Packer, 
  Paragraph, 
  Table, 
  TableRow, 
  TableCell, 
  TextRun, 
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  PageBreak,
  Header,
  Footer,
  PageNumber,
  NumberFormat,
} from 'docx';
import { saveAs } from 'file-saver';
import { 
  Transaction, 
  TallyResult, 
  AnalysisResult, 
  Settings,
  CategoryTotal,
  PeriodTotal 
} from '@/types';
import { formatCurrency, formatDate, formatNumber } from '@/utils/formatters';

export function useExport() {
  /**
   * Export to Excel
   */
  const exportToExcel = useCallback((
    transactions: Transaction[],
    tallyResult: TallyResult | null,
    analysisResult: AnalysisResult | null,
    settings: Settings
  ) => {
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryData = createSummarySheet(tallyResult, analysisResult, settings);
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    applySheetFormatting(summarySheet);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Sheet 2: Ledger
    const ledgerData = createLedgerSheet(transactions, settings);
    const ledgerSheet = XLSX.utils.aoa_to_sheet(ledgerData);
    applyLedgerFormatting(ledgerSheet);
    XLSX.utils.book_append_sheet(workbook, ledgerSheet, 'Ledger');

    // Sheet 3: Category Analysis
    if (tallyResult?.categoryTotals) {
      const categoryData = createCategorySheet(tallyResult.categoryTotals, settings);
      const categorySheet = XLSX.utils.aoa_to_sheet(categoryData);
      applySheetFormatting(categorySheet);
      XLSX.utils.book_append_sheet(workbook, categorySheet, 'Category Analysis');
    }

    // Sheet 4: Discrepancies
    if (tallyResult?.discrepancies && tallyResult.discrepancies.length > 0) {
      const discrepancyData = createDiscrepancySheet(tallyResult.discrepancies);
      const discrepancySheet = XLSX.utils.aoa_to_sheet(discrepancyData);
      applySheetFormatting(discrepancySheet);
      XLSX.utils.book_append_sheet(workbook, discrepancySheet, 'Discrepancies');
    }

    // Sheet 5: Monthly Report
    if (tallyResult?.periodTotals) {
      const monthlyData = createMonthlySheet(tallyResult.periodTotals, settings);
      const monthlySheet = XLSX.utils.aoa_to_sheet(monthlyData);
      applySheetFormatting(monthlySheet);
      XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Report');
    }

    // Generate and download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `AccountTally_Report_${formatDate(new Date(), 'YYYY-MM-DD')}.xlsx`);
  }, []);

  /**
   * Export to Word
   */
  const exportToWord = useCallback(async (
    transactions: Transaction[],
    tallyResult: TallyResult | null,
    analysisResult: AnalysisResult | null,
    settings: Settings
  ) => {
    const doc = new Document({
      styles: {
        paragraphStyles: [
          {
            id: 'Normal',
            name: 'Normal',
            run: {
              size: 24,
              font: 'Calibri',
            },
          },
        ],
      },
      sections: [
        // Cover Page
        {
          properties: {},
          children: createCoverPage(settings),
        },
        // Main Content
        {
          properties: {},
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: settings.companyName, italics: true, size: 20 })],
                  alignment: AlignmentType.RIGHT,
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: 'Page ', size: 20 }),
                    new TextRun({ children: [PageNumber.CURRENT], size: 20 }),
                    new TextRun({ text: ' of ', size: 20 }),
                    new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 20 }),
                  ],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
          },
          children: [
            // Executive Summary
            ...createExecutiveSummary(analysisResult),
            // Tally Result
            ...createTallyResultSection(tallyResult, settings),
            // KPI Table
            ...createKPITable(tallyResult, settings),
            // Category Breakdown
            ...createCategorySection(tallyResult?.categoryTotals || [], settings),
            // Monthly Summary
            ...createMonthlySection(tallyResult?.periodTotals || [], settings),
            // Discrepancies
            ...(tallyResult?.discrepancies && tallyResult.discrepancies.length > 0
              ? createDiscrepancySection(tallyResult.discrepancies)
              : []),
            new Paragraph({ children: [new PageBreak()] }),
            // Appendix - Ledger
            ...createAppendixLedger(transactions, settings),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `AccountTally_Report_${formatDate(new Date(), 'YYYY-MM-DD')}.docx`);
  }, []);

  return {
    exportToExcel,
    exportToWord,
  };
}

// ==================== EXCEL HELPERS ====================

function createSummarySheet(
  tallyResult: TallyResult | null,
  analysisResult: AnalysisResult | null,
  settings: Settings
): (string | number)[][] {
  const rows: (string | number)[][] = [
    ['AccountTally Pro - Financial Summary Report'],
    ['Generated:', new Date().toLocaleDateString()],
    ['Company:', settings.companyName],
    [''],
    ['KEY PERFORMANCE INDICATORS'],
    ['Metric', 'Value'],
    ['Total Debits', tallyResult?.totalDebits || 0],
    ['Total Credits', tallyResult?.totalCredits || 0],
    ['Net Balance', tallyResult?.netBalance || 0],
    ['Status', tallyResult?.isBalanced ? 'Balanced' : 'Discrepancy Found'],
    ['Transaction Count', tallyResult?.accountTotals.reduce((sum, a) => sum + a.transactionCount, 0) || 0],
    [''],
    ['FINANCIAL HEALTH'],
    ['Health Score', analysisResult?.financialHealthScore || 0],
    ['Trend Direction', analysisResult?.trendDirection || 'N/A'],
    ['Trend %', analysisResult?.trendPercentage || 0],
    ['Anomalies Found', analysisResult?.anomalies.length || 0],
    ['Duplicates Found', analysisResult?.duplicates.length || 0],
    [''],
    ['SUMMARY NARRATIVE'],
    [analysisResult?.summaryNarrative || 'No analysis available.'],
  ];
  return rows;
}

function createLedgerSheet(
  transactions: Transaction[],
  settings: Settings
): (string | number)[][] {
  const header = ['Date', 'Account', 'Description', 'Category', 'Debit', 'Credit', 'Balance'];
  const rows: (string | number)[][] = [header];

  let runningBalance = 0;
  transactions.forEach((t) => {
    runningBalance += t.credit - t.debit;
    rows.push([
      formatDate(t.date, settings.dateFormat),
      t.account,
      t.description,
      t.category,
      t.debit,
      t.credit,
      runningBalance,
    ]);
  });

  // Add totals row
  rows.push(['']);
  rows.push([
    'TOTALS',
    '',
    '',
    '',
    transactions.reduce((sum, t) => sum + t.debit, 0),
    transactions.reduce((sum, t) => sum + t.credit, 0),
    runningBalance,
  ]);

  return rows;
}

function createCategorySheet(
  categories: CategoryTotal[],
  settings: Settings
): (string | number)[][] {
  const rows: (string | number)[][] = [
    ['Category Analysis'],
    [''],
    ['Category', 'Total Debit', 'Total Credit', 'Balance', 'Transactions', '% of Total'],
  ];

  categories.forEach((cat) => {
    rows.push([
      cat.category,
      cat.totalDebit,
      cat.totalCredit,
      cat.balance,
      cat.transactionCount,
      cat.percentage.toFixed(2),
    ]);
  });

  return rows;
}

function createDiscrepancySheet(
  discrepancies: { type: string; severity: string; message: string; details: Record<string, unknown> }[]
): (string | number)[][] {
  const rows: (string | number)[][] = [
    ['Discrepancies Report'],
    [''],
    ['Type', 'Severity', 'Message', 'Details'],
  ];

  discrepancies.forEach((d) => {
    rows.push([
      d.type,
      d.severity,
      d.message,
      JSON.stringify(d.details),
    ]);
  });

  return rows;
}

function createMonthlySheet(
  periods: PeriodTotal[],
  settings: Settings
): (string | number)[][] {
  const monthlyPeriods = periods.filter((p) => p.periodType === 'monthly');
  const rows: (string | number)[][] = [
    ['Monthly Summary Report'],
    [''],
    ['Period', 'Total Debit', 'Total Credit', 'Net Flow', 'Transactions'],
  ];

  monthlyPeriods.forEach((p) => {
    rows.push([
      p.period,
      p.totalDebit,
      p.totalCredit,
      p.netFlow,
      p.transactionCount,
    ]);
  });

  return rows;
}

function applySheetFormatting(sheet: XLSX.WorkSheet) {
  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
  const colWidths: number[] = [];

  for (let C = range.s.c; C <= range.e.c; ++C) {
    let maxW = 10;
    for (let R = range.s.r; R <= range.e.r; ++R) {
      const cell = sheet[XLSX.utils.encode_cell({ r: R, c: C })];
      if (cell && cell.v) {
        const len = String(cell.v).length;
        maxW = Math.max(maxW, len + 2);
      }
    }
    colWidths.push({ wch: Math.min(maxW, 50) } as unknown as number);
  }
  sheet['!cols'] = colWidths as XLSX.ColInfo[];
}

function applyLedgerFormatting(sheet: XLSX.WorkSheet) {
  applySheetFormatting(sheet);
  // Freeze top row
  sheet['!freeze'] = { xSplit: 0, ySplit: 1 };
}

// ==================== WORD HELPERS ====================

function createCoverPage(settings: Settings): Paragraph[] {
  return [
    new Paragraph({ children: [] }),
    new Paragraph({ children: [] }),
    new Paragraph({ children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: settings.companyName,
          bold: true,
          size: 72,
          color: '1a365d',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({ children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'Financial Tally Report',
          size: 48,
          color: '4a5568',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({ children: [] }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated on ${new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}`,
          size: 24,
          italics: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'AccountTally Pro',
          size: 20,
          color: '718096',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  ];
}

function createExecutiveSummary(analysisResult: AnalysisResult | null): Paragraph[] {
  return [
    new Paragraph({
      children: [new TextRun({ text: 'Executive Summary', heading: HeadingLevel.HEADING_1 })],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: analysisResult?.summaryNarrative || 'No analysis data available.',
          size: 24,
        }),
      ],
    }),
    new Paragraph({ children: [] }),
  ];
}

function createTallyResultSection(
  tallyResult: TallyResult | null,
  settings: Settings
): Paragraph[] {
  return [
    new Paragraph({
      children: [new TextRun({ text: 'Tally Result', heading: HeadingLevel.HEADING_1 })],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Status: ${tallyResult?.isBalanced ? 'Balanced ✓' : 'Discrepancy Found ⚠️'}`,
          bold: true,
          size: 28,
          color: tallyResult?.isBalanced ? '38a169' : 'e53e3e',
        }),
      ],
    }),
    tallyResult && !tallyResult.isBalanced
      ? new Paragraph({
          children: [
            new TextRun({
              text: `Discrepancy Amount: ${formatCurrency(tallyResult.discrepancyAmount, settings.currency)}`,
              size: 24,
              color: 'e53e3e',
            }),
          ],
        })
      : new Paragraph({ children: [] }),
    new Paragraph({ children: [] }),
  ];
}

function createKPITable(tallyResult: TallyResult | null, settings: Settings): Paragraph[] {
  const kpis = [
    ['Total Debits', formatCurrency(tallyResult?.totalDebits || 0, settings.currency)],
    ['Total Credits', formatCurrency(tallyResult?.totalCredits || 0, settings.currency)],
    ['Net Balance', formatCurrency(tallyResult?.netBalance || 0, settings.currency)],
    ['Accounts Count', String(tallyResult?.accountTotals.length || 0)],
    ['Categories Count', String(tallyResult?.categoryTotals.length || 0)],
    ['Transactions', String(tallyResult?.accountTotals.reduce((s, a) => s + a.transactionCount, 0) || 0)],
  ];

  const tableRows = kpis.map(([label, value]) => 
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: label, bold: true })] })],
          width: { size: 50, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: value })] })],
          width: { size: 50, type: WidthType.PERCENTAGE },
        }),
      ],
    })
  );

  return [
    new Paragraph({
      children: [new TextRun({ text: 'Key Performance Indicators', heading: HeadingLevel.HEADING_2 })],
    }),
    new Table({
      rows: tableRows,
      width: { size: 100, type: WidthType.PERCENTAGE },
    }),
    new Paragraph({ children: [] }),
  ];
}

function createCategorySection(categories: CategoryTotal[], settings: Settings): Paragraph[] {
  if (categories.length === 0) return [];

  const headerRow = new TableRow({
    children: ['Category', 'Debit', 'Credit', 'Balance'].map((text) =>
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
        shading: { fill: 'edf2f7' },
      })
    ),
  });

  const dataRows = categories.map((cat) =>
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph(cat.category)] }),
        new TableCell({ children: [new Paragraph(formatCurrency(cat.totalDebit, settings.currency))] }),
        new TableCell({ children: [new Paragraph(formatCurrency(cat.totalCredit, settings.currency))] }),
        new TableCell({ children: [new Paragraph(formatCurrency(cat.balance, settings.currency))] }),
      ],
    })
  );

  return [
    new Paragraph({
      children: [new TextRun({ text: 'Category Breakdown', heading: HeadingLevel.HEADING_2 })],
    }),
    new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    }),
    new Paragraph({ children: [] }),
  ];
}

function createMonthlySection(periods: PeriodTotal[], settings: Settings): Paragraph[] {
  const monthlyPeriods = periods.filter((p) => p.periodType === 'monthly');
  if (monthlyPeriods.length === 0) return [];

  const headerRow = new TableRow({
    children: ['Period', 'Debit', 'Credit', 'Net Flow'].map((text) =>
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
        shading: { fill: 'edf2f7' },
      })
    ),
  });

  const dataRows = monthlyPeriods.map((p) =>
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph(p.period)] }),
        new TableCell({ children: [new Paragraph(formatCurrency(p.totalDebit, settings.currency))] }),
        new TableCell({ children: [new Paragraph(formatCurrency(p.totalCredit, settings.currency))] }),
        new TableCell({ children: [new Paragraph(formatCurrency(p.netFlow, settings.currency))] }),
      ],
    })
  );

  return [
    new Paragraph({
      children: [new TextRun({ text: 'Monthly Summary', heading: HeadingLevel.HEADING_2 })],
    }),
    new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    }),
    new Paragraph({ children: [] }),
  ];
}

function createDiscrepancySection(
  discrepancies: { type: string; severity: string; message: string }[]
): Paragraph[] {
  const headerRow = new TableRow({
    children: ['Type', 'Severity', 'Message'].map((text) =>
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
        shading: { fill: 'fed7d7' },
      })
    ),
  });

  const dataRows = discrepancies.map((d) =>
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph(d.type)] }),
        new TableCell({ children: [new Paragraph(d.severity)] }),
        new TableCell({ children: [new Paragraph(d.message)] }),
      ],
    })
  );

  return [
    new Paragraph({
      children: [new TextRun({ text: 'Discrepancies Found', heading: HeadingLevel.HEADING_2 })],
    }),
    new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    }),
    new Paragraph({ children: [] }),
  ];
}

function createAppendixLedger(transactions: Transaction[], settings: Settings): Paragraph[] {
  if (transactions.length === 0) return [];

  const headerRow = new TableRow({
    children: ['Date', 'Account', 'Description', 'Category', 'Debit', 'Credit'].map((text) =>
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 20 })] })],
        shading: { fill: 'edf2f7' },
      })
    ),
  });

  const dataRows = transactions.slice(0, 100).map((t) => // Limit to 100 for performance
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: formatDate(t.date, settings.dateFormat), size: 20 })] })] }),
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: t.account, size: 20 })] })] }),
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: t.description, size: 20 })] })] }),
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: t.category, size: 20 })] })] }),
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: formatCurrency(t.debit, settings.currency), size: 20 })] })] }),
        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: formatCurrency(t.credit, settings.currency), size: 20 })] })] }),
      ],
    })
  );

  return [
    new Paragraph({
      children: [new TextRun({ text: 'Appendix: Transaction Ledger', heading: HeadingLevel.HEADING_1 })],
    }),
    new Paragraph({
      children: [new TextRun({ text: `Showing ${Math.min(transactions.length, 100)} of ${transactions.length} transactions`, italics: true })],
    }),
    new Paragraph({ children: [] }),
    new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    }),
  ];
}
