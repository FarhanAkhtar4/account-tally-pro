// AccountTally Pro - Stepper Component
// Progress indicator for the workflow

'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
  id: number;
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { id: 0, label: 'Upload', description: 'Upload or enter data' },
  { id: 1, label: 'Map', description: 'Map columns' },
  { id: 2, label: 'Analyze', description: 'View analysis' },
  { id: 3, label: 'Export', description: 'Download reports' },
];

interface StepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function Stepper({ currentStep, onStepClick }: StepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            {/* Step circle and label */}
            <button
              onClick={() => onStepClick?.(step.id)}
              disabled={step.id > currentStep}
              className={cn(
                'flex flex-col items-center group cursor-pointer',
                step.id > currentStep && 'cursor-not-allowed'
              )}
            >
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200',
                  step.id < currentStep && 'bg-emerald-500 border-emerald-500 text-white',
                  step.id === currentStep && 'bg-blue-600 border-blue-600 text-white',
                  step.id > currentStep && 'bg-slate-100 border-slate-300 text-slate-400'
                )}
              >
                {step.id < currentStep ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span className="text-sm font-semibold">{step.id + 1}</span>
                )}
              </div>
              <div className="mt-2 text-center">
                <p
                  className={cn(
                    'text-sm font-medium transition-colors',
                    step.id === currentStep && 'text-blue-600',
                    step.id < currentStep && 'text-emerald-600',
                    step.id > currentStep && 'text-slate-400'
                  )}
                >
                  {step.label}
                </p>
                <p className="text-xs text-slate-500 hidden sm:block">{step.description}</p>
              </div>
            </button>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div className="flex-1 mx-2 sm:mx-4">
                <div
                  className={cn(
                    'h-1 rounded-full transition-all duration-300',
                    step.id < currentStep ? 'bg-emerald-500' : 'bg-slate-200'
                  )}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
