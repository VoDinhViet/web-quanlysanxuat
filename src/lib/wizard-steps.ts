export type WizardStepNavItem<TStep extends string> = {
  value: TStep;
  prevLabel?: string;
  nextLabel?: string;
};

export type WizardStepNav<TStep extends string> = {
  prevStep?: TStep;
  prevLabel?: string;
  nextStep?: TStep;
  nextLabel?: string;
};

export function getStepNav<TStep extends string>(
  steps: WizardStepNavItem<TStep>[],
  currentStep: TStep,
): WizardStepNav<TStep> {
  const index = steps.findIndex((step) => step.value === currentStep);
  const current = steps[index];

  return {
    prevStep: index > 0 ? steps[index - 1].value : undefined,
    prevLabel: current.prevLabel,
    nextStep: index < steps.length - 1 ? steps[index + 1].value : undefined,
    nextLabel: current.nextLabel,
  };
}
