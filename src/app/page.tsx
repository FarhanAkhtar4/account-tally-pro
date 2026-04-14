// AccountTally Pro - Main Application Page
// Complete SaaS application for account data tallying

'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  FileSpreadsheet, 
  Settings as SettingsIcon, 
  BarChart3, 
  Download,
  Menu,
  X,
  RefreshCw,
  Table,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Import components
import { Stepper } from '@/components/shared/Stepper';
import { EmptyState } from '@/components/shared/EmptyState';
import { DashboardSkeleton } from '@/components/shared/LoadingSkeleton';
import { FileUploader } from '@/components/upload/FileUploader';
import { ColumnMapper } from '@/components/upload/ColumnMapper';
import { DataPreview } from '@/components/upload/DataPreview';
import { ManualEntry } from '@/components/upload/ManualEntry';
import { KPICards } from '@/components/dashboard/KPICards';
import { ChartGrid } from '@/components/dashboard/ChartGrid';
import { LedgerTable } from '@/components/dashboard/LedgerTable';
import { DiscrepancyPanel } from '@/components/dashboard/DiscrepancyPanel';
import { ExportModal } from '@/components/export/ExportModal';
import { SettingsPanel } from '@/components/settings/SettingsPanel';

// Import hooks and utilities
import {
  useTransactions,
  useParsedData,
  useTallyResult,
  useAnalysisResult,
  useCurrentStep,
  useIsLoading,
  useColumnMapping,
  useNeedsMapping,
  useSettings,
  useSetTransactions,
  useSetParsedData,
  useSetTallyResult,
  useSetAnalysisResult,
  useSetCurrentStep,
  useSetIsLoading,
  useSetColumnMapping,
  useSetNeedsMapping,
  useResetAll,
} from '@/store/appStore';
import { useDataParser } from '@/hooks/useDataParser';
import { useExport } from '@/hooks/useExport';
import { calculateTally } from '@/utils/tallyEngine';
import { analyzeTransactions } from '@/utils/analysisEngine';
import { getSampleTransactions } from '@/utils/sampleData';

export default function AccountTallyPro() {
  // State from store
  const transactions = useTransactions();
  const parsedData = useParsedData();
  const tallyResult = useTallyResult();
  const analysisResult = useAnalysisResult();
  const currentStep = useCurrentStep();
  const isLoading = useIsLoading();
  const columnMapping = useColumnMapping();
  const needsMapping = useNeedsMapping();
  const settings = useSettings();
  
  // Actions from store - use individual hooks for stable references
  const setTransactions = useSetTransactions();
  const setParsedData = useSetParsedData();
  const setTallyResult = useSetTallyResult();
  const setAnalysisResult = useSetAnalysisResult();
  const setCurrentStep = useSetCurrentStep();
  const setIsLoading = useSetIsLoading();
  const setColumnMapping = useSetColumnMapping();
  const setNeedsMapping = useSetNeedsMapping();
  const resetAll = useResetAll();

  // Local state
  const [entryMode, setEntryMode] = useState<'upload' | 'manual'>('upload');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [activeDashboardTab, setActiveDashboardTab] = useState('overview');

  // Hooks
  const { toast } = useToast();
  const { parseFile } = useDataParser();
  const { exportToExcel, exportToWord } = useExport();

  // Handle file upload
  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const result = await parseFile(file);
      setParsedData(result);
      
      if (result.errors.length > 0) {
        toast({
          title: 'Parse Warnings',
          description: `${result.errors.length} issues found during parsing`,
          variant: 'default',
        });
      }
      
      if (result.transactions.length > 0) {
        setTransactions(result.transactions);
        // Check if column mapping is needed
        const unknownCount = Object.values(result.columnTypes).filter(t => t === 'unknown').length;
        if (unknownCount > 0) {
          setNeedsMapping(true);
          setCurrentStep(1);
        } else {
          // Process data directly
          processData(result.transactions);
          setCurrentStep(2);
        }
        toast({
          title: 'File Parsed',
          description: `Successfully parsed ${result.transactions.length} transactions`,
        });
      } else {
        toast({
          title: 'No Data Found',
          description: 'The file appears to be empty or could not be parsed',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Parse Error',
        description: error instanceof Error ? error.message : 'Failed to parse file',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [parseFile, setParsedData, setTransactions, setNeedsMapping, setCurrentStep, setIsLoading, toast]);

  // Process data (tally + analysis)
  const processData = useCallback((txns: typeof transactions) => {
    if (txns.length === 0) return;
    
    setIsLoading(true);
    try {
      // Run tally engine
      const tally = calculateTally(txns);
      setTallyResult(tally);
      
      // Run analysis engine
      const analysis = analyzeTransactions(txns, tally);
      setAnalysisResult(analysis);
      
      // Mark anomalies and duplicates in transactions
      const enhancedTxns = txns.map(t => ({
        ...t,
        isAnomaly: analysis.anomalies.some(a => a.transactionId === t.id),
        isDuplicate: analysis.duplicates.some(d => d.transactionIds.includes(t.id)),
        hasDiscrepancy: tally.discrepancies.some(d => d.transactionId === t.id),
      }));
      setTransactions(enhancedTxns);
      
      toast({
        title: 'Analysis Complete',
        description: `Processed ${txns.length} transactions`,
      });
    } catch (error) {
      toast({
        title: 'Analysis Error',
        description: 'Failed to analyze transactions',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [setIsLoading, setTallyResult, setAnalysisResult, setTransactions, toast]);

  // Handle column mapping complete
  const handleMappingComplete = useCallback((mapping: typeof columnMapping) => {
    setColumnMapping(mapping);
    setNeedsMapping(false);
    if (parsedData?.transactions) {
      processData(parsedData.transactions);
      setCurrentStep(2);
    }
  }, [parsedData, setColumnMapping, setNeedsMapping, processData, setCurrentStep]);

  // Handle manual entry
  const handleManualEntry = useCallback((txns: typeof transactions) => {
    setTransactions(txns);
    processData(txns);
    setCurrentStep(2);
    toast({
      title: 'Data Added',
      description: `Added ${txns.length} transactions`,
    });
  }, [setTransactions, processData, setCurrentStep, toast]);

  // Handle export
  const handleExportExcel = useCallback(() => {
    exportToExcel(transactions, tallyResult, analysisResult, settings);
    toast({
      title: 'Export Complete',
      description: 'Excel file downloaded successfully',
    });
  }, [transactions, tallyResult, analysisResult, settings, exportToExcel, toast]);

  const handleExportWord = useCallback(() => {
    exportToWord(transactions, tallyResult, analysisResult, settings);
    toast({
      title: 'Export Complete',
      description: 'Word document downloaded successfully',
    });
  }, [transactions, tallyResult, analysisResult, settings, exportToWord, toast]);

  // Load sample data
  const loadSampleData = useCallback(() => {
    const sample = getSampleTransactions();
    setTransactions(sample);
    processData(sample);
    setCurrentStep(2);
    toast({
      title: 'Sample Data Loaded',
      description: `Loaded ${sample.length} sample transactions`,
    });
  }, [setTransactions, processData, setCurrentStep, toast]);

  // Reset application
  const handleReset = useCallback(() => {
    resetAll();
    toast({
      title: 'Reset Complete',
      description: 'All data has been cleared',
    });
  }, [resetAll, toast]);

  // Navigate to step
  const goToStep = useCallback((step: number) => {
    if (step <= currentStep || (step === 2 && transactions.length > 0)) {
      setCurrentStep(step);
    }
  }, [currentStep, transactions.length, setCurrentStep]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                <FileSpreadsheet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  AccountTally Pro
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                  Professional Account Data Tallying
                </p>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-3">
              {transactions.length > 0 && (
                <>
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <ExportModal
                    transactions={transactions}
                    tallyResult={tallyResult}
                    analysisResult={analysisResult}
                    settings={settings}
                    onExportExcel={handleExportExcel}
                    onExportWord={handleExportWord}
                    trigger={
                      <Button size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                    }
                  />
                </>
              )}
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <SettingsIcon className="w-5 h-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                  </DialogHeader>
                  <SettingsPanel />
                </DialogContent>
              </Dialog>
            </div>

            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Stepper */}
        <div className="mb-8">
          <Stepper currentStep={currentStep} onStepClick={goToStep} />
        </div>

        {/* Step Content */}
        <div className="max-w-7xl mx-auto">
          {/* Step 0: Upload */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Upload Your Data
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400">
                    Drag and drop a file or enter data manually
                  </p>
                </div>
                <Button variant="outline" onClick={loadSampleData}>
                  Load Sample Data
                </Button>
              </div>

              {/* Entry Mode Tabs */}
              <Tabs value={entryMode} onValueChange={(v) => setEntryMode(v as 'upload' | 'manual')}>
                <TabsList>
                  <TabsTrigger value="upload">File Upload</TabsTrigger>
                  <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="mt-6">
                  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8">
                    <FileUploader onFileSelect={handleFileSelect} isLoading={isLoading} />
                  </div>
                </TabsContent>

                <TabsContent value="manual" className="mt-6">
                  <ManualEntry
                    onSubmit={handleManualEntry}
                    onCancel={() => setEntryMode('upload')}
                  />
                </TabsContent>
              </Tabs>
            </div>
          )}

          {/* Step 1: Column Mapping */}
          {currentStep === 1 && needsMapping && parsedData && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Map Your Columns
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  We couldn't automatically detect some columns. Please map them manually.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
                <ColumnMapper
                  columns={parsedData.columns}
                  detectedTypes={parsedData.columnTypes}
                  onMappingComplete={handleMappingComplete}
                  onSkip={() => {
                    setNeedsMapping(false);
                    processData(transactions);
                    setCurrentStep(2);
                  }}
                />
              </div>
            </div>
          )}

          {/* Step 2: Analysis Dashboard */}
          {currentStep === 2 && (
            <div className="space-y-6">
              {isLoading ? (
                <DashboardSkeleton />
              ) : transactions.length === 0 ? (
                <EmptyState type="analysis" onAction={() => setCurrentStep(0)} />
              ) : (
                <>
                  {/* KPI Cards */}
                  <KPICards tallyResult={tallyResult} analysisResult={analysisResult} />

                  {/* Tally Status Banner */}
                  {tallyResult && (
                    <div className={`rounded-xl p-4 ${
                      tallyResult.isBalanced
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800'
                    }`}>
                      <div className="flex items-center gap-3">
                        {tallyResult.isBalanced ? (
                          <>
                            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                              <span className="text-white text-xl">✓</span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-emerald-800 dark:text-emerald-200">
                                Accounts Balanced
                              </h3>
                              <p className="text-emerald-600 dark:text-emerald-400">
                                Total debits equal total credits
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center">
                              <AlertTriangle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                                Discrepancy Found
                              </h3>
                              <p className="text-amber-600 dark:text-amber-400">
                                Total debits do not equal total credits by {tallyResult.discrepancyAmount.toLocaleString()}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Dashboard Tabs */}
                  <Tabs value={activeDashboardTab} onValueChange={setActiveDashboardTab}>
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="overview">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Charts
                      </TabsTrigger>
                      <TabsTrigger value="ledger">
                        <Table className="w-4 h-4 mr-2" />
                        Ledger
                      </TabsTrigger>
                      <TabsTrigger value="discrepancies">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Issues
                      </TabsTrigger>
                      <TabsTrigger value="export">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="mt-6">
                      <ChartGrid
                        transactions={transactions}
                        tallyResult={tallyResult}
                        analysisResult={analysisResult}
                      />
                    </TabsContent>

                    <TabsContent value="ledger" className="mt-6">
                      <LedgerTable transactions={transactions} />
                    </TabsContent>

                    <TabsContent value="discrepancies" className="mt-6">
                      <DiscrepancyPanel
                        tallyResult={tallyResult}
                        analysisResult={analysisResult}
                      />
                    </TabsContent>

                    <TabsContent value="export" className="mt-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                          <h3 className="font-semibold mb-4">Export to Excel</h3>
                          <p className="text-slate-600 dark:text-slate-400 mb-4">
                            Generate a multi-sheet Excel workbook with all your financial data, 
                            including summary, ledger, category analysis, and discrepancies.
                          </p>
                          <Button onClick={handleExportExcel} className="w-full">
                            <FileSpreadsheet className="w-4 h-4 mr-2" />
                            Download Excel (.xlsx)
                          </Button>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                          <h3 className="font-semibold mb-4">Export to Word</h3>
                          <p className="text-slate-600 dark:text-slate-400 mb-4">
                            Generate a professional Word document with executive summary, 
                            KPI tables, category breakdowns, and the full ledger appendix.
                          </p>
                          <Button onClick={handleExportWord} className="w-full">
                            <Download className="w-4 h-4 mr-2" />
                            Download Word (.docx)
                          </Button>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Navigation */}
                  <div className="flex justify-between pt-6 border-t">
                    <Button variant="outline" onClick={() => setCurrentStep(0)}>
                      Upload New Data
                    </Button>
                    <Button onClick={() => setCurrentStep(3)}>
                      Continue to Export
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 3: Export */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Export Your Report
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Download your financial analysis in your preferred format
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:border-blue-400 transition-colors cursor-pointer" onClick={handleExportExcel}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Excel (.xlsx)</h3>
                      <p className="text-slate-500">Multi-sheet workbook</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 mb-4">
                    <li>✓ Summary sheet with KPIs</li>
                    <li>✓ Full transaction ledger</li>
                    <li>✓ Category analysis</li>
                    <li>✓ Discrepancies report</li>
                    <li>✓ Monthly summary</li>
                  </ul>
                  <Button className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download Excel
                  </Button>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:border-blue-400 transition-colors cursor-pointer" onClick={handleExportWord}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <Download className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Word (.docx)</h3>
                      <p className="text-slate-500">Professional document</p>
                    </div>
                  </div>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 mb-4">
                    <li>✓ Cover page with company info</li>
                    <li>✓ Executive summary</li>
                    <li>✓ KPI tables</li>
                    <li>✓ Category breakdown</li>
                    <li>✓ Full ledger appendix</li>
                  </ul>
                  <Button className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download Word
                  </Button>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  Back to Analysis
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  Start Over
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              © 2024 AccountTally Pro. Professional account data tallying.
            </p>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>{settings.companyName}</span>
              <span>•</span>
              <span>{settings.currency}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}
