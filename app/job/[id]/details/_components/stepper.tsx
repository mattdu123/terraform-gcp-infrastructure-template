'use client';
import React from 'react';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils/cn';

type Step = {
  index: string;
  label: string;
  sublabel?: string;
};

type StepperProps = {
  steps: Step[];
  currentStep: number; // 1-based
  onStepClick?: (stepIndex: string) => void;
};

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  onStepClick,
}) => {
  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'active';
    return 'upcoming';
  };

  const getStepStyles = (stepIndex: number) => {
    const status = getStepStatus(stepIndex);

    switch (status) {
      case 'completed':
        return {
          bg: 'bg-green-600',
          text: 'text-white',
          label: 'text-green-500',
          sublabel: 'text-green-400',
        };
      case 'active':
        return {
          bg: 'bg-green-600',
          text: 'text-white',
          label: 'text-green-500',
          sublabel: 'text-green-400',
        };
      case 'upcoming':
        return {
          bg: 'bg-gray-700',
          text: 'text-gray-300',
          label: 'text-gray-300',
          sublabel: 'text-gray-400',
        };
    }
  };

  return (
    <nav
      aria-label="Progress"
      className="w-full bg-white rounded-lg overflow-hidden"
    >
      <ol className="flex items-center">
        {steps.map((step, idx) => {
          const styles = getStepStyles(idx + 1);
          const isLast = idx === steps.length - 1;

          return (
            <li key={step.label} className="relative flex-1 flex items-center">
              <Button
                type="button"
                onClick={() =>
                  onStepClick && onStepClick(step.index.toString())
                }
                className={cn(
                  'relative flex-1 h-16 px-6 py-3 rounded-none border-0 transition-all duration-200',
                  'flex flex-col items-center justify-center text-center',
                  'focus:outline-none focus:ring-0',
                  styles.bg,
                  !isLast && 'clip-path-chevron'
                )}
                style={{
                  clipPath: !isLast
                    ? 'polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%)'
                    : undefined,
                }}
                aria-current={
                  getStepStatus(idx + 1) === 'active' ? 'step' : undefined
                }
              >
                <span className={cn('text-sm font-semibold', styles.text)}>
                  {step.label}
                </span>
                {step.sublabel && (
                  <span className={cn('text-xs mt-1 z-50', styles.text)}>
                    {step.sublabel}
                  </span>
                )}
              </Button>
              {!isLast && (
                <div className="absolute right-0 top-0 bottom-0 w-5 z-10 pointer-events-none" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
