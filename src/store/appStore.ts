// AccountTally Pro - Global State Store
// Zustand store for application state management

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  Transaction, 
  ParsedData, 
  TallyResult,
  AnalysisResult, 
  ColumnMapping,
  Settings,
  AppState 
} from '@/types';

// Default settings
const defaultSettings: Settings = {
  companyName: 'Your Company',
  companyLogo: null,
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
  fiscalYearStart: 1,
  theme: 'system',
  columnMappingPresets: [],
};

// Create the store
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      transactions: [],
      parsedData: null,
      tallyResult: null,
      analysisResult: null,
      currentStep: 0,
      isLoading: false,
      columnMapping: null,
      needsMapping: false,
      settings: defaultSettings,

      // Actions
      setTransactions: (transactions) => set({ transactions }),
      setParsedData: (parsedData) => set({ parsedData }),
      setTallyResult: (tallyResult) => set({ tallyResult }),
      setAnalysisResult: (analysisResult) => set({ analysisResult }),
      setCurrentStep: (currentStep) => set({ currentStep }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setColumnMapping: (columnMapping) => set({ columnMapping }),
      setNeedsMapping: (needsMapping) => set({ needsMapping }),
      updateSettings: (newSettings) => 
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        })),
      resetAll: () => set({
        transactions: [],
        parsedData: null,
        tallyResult: null,
        analysisResult: null,
        currentStep: 0,
        isLoading: false,
        columnMapping: null,
        needsMapping: false,
      }),
    }),
    {
      name: 'account-tally-storage',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);

// Individual selectors for each piece of state
export const useTransactions = () => useAppStore((state) => state.transactions);
export const useParsedData = () => useAppStore((state) => state.parsedData);
export const useTallyResult = () => useAppStore((state) => state.tallyResult);
export const useAnalysisResult = () => useAppStore((state) => state.analysisResult);
export const useCurrentStep = () => useAppStore((state) => state.currentStep);
export const useIsLoading = () => useAppStore((state) => state.isLoading);
export const useColumnMapping = () => useAppStore((state) => state.columnMapping);
export const useNeedsMapping = () => useAppStore((state) => state.needsMapping);
export const useSettings = () => useAppStore((state) => state.settings);

// Individual selectors for each action
export const useSetTransactions = () => useAppStore((state) => state.setTransactions);
export const useSetParsedData = () => useAppStore((state) => state.setParsedData);
export const useSetTallyResult = () => useAppStore((state) => state.setTallyResult);
export const useSetAnalysisResult = () => useAppStore((state) => state.setAnalysisResult);
export const useSetCurrentStep = () => useAppStore((state) => state.setCurrentStep);
export const useSetIsLoading = () => useAppStore((state) => state.setIsLoading);
export const useSetColumnMapping = () => useAppStore((state) => state.setColumnMapping);
export const useSetNeedsMapping = () => useAppStore((state) => state.setNeedsMapping);
export const useUpdateSettings = () => useAppStore((state) => state.updateSettings);
export const useResetAll = () => useAppStore((state) => state.resetAll);
