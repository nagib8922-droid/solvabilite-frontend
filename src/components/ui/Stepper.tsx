import { Check } from 'lucide-react';

export interface Step {
  id: string;
  label: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="w-full py-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;

          return (
            <div key={step.id} className="flex-1 relative">
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center font-semibold text-lg z-10
                    ${isCompleted ? 'bg-success text-white' : ''}
                    ${isCurrent ? 'bg-primary text-white ring-4 ring-primary-100' : ''}
                    ${isUpcoming ? 'bg-gray-200 text-gray-500' : ''}
                  `}
                >
                  {isCompleted ? <Check className="w-6 h-6" /> : stepNumber}
                </div>

                {/* Label */}
                <div className="mt-3 text-center">
                  <div
                    className={`
                      font-medium text-sm
                      ${isCurrent ? 'text-primary' : ''}
                      ${isCompleted ? 'text-gray-700' : ''}
                      ${isUpcoming ? 'text-gray-500' : ''}
                    `}
                  >
                    {step.label}
                  </div>
                  {step.description && (
                    <div className="text-xs text-gray-500 mt-1">{step.description}</div>
                  )}
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div
                  className={`
                    absolute top-6 left-1/2 w-full h-0.5 -z-0
                    ${isCompleted ? 'bg-success' : 'bg-gray-200'}
                  `}
                  style={{ transform: 'translateY(-50%)' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
