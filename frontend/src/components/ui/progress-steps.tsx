import { cn } from '../../lib/cn';

interface ProgressStepsProps {
  steps: string[];
  current: number;
  label?: string;
}

export function ProgressSteps({ steps, current, label = 'Progress' }: ProgressStepsProps) {
  return (
    <nav aria-label={label} className="w-full">
      <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {steps.map((step, index) => {
          const isCurrent = index === current;
          const isDone = index < current;
          return (
            <li key={step} className="flex items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold',
                  isDone && 'border-accent bg-accent text-white',
                  isCurrent && 'border-accent text-accent',
                  !isDone && !isCurrent && 'border-line text-ink-400',
                )}
                aria-hidden="true"
              >
                {isDone ? '✓' : index + 1}
              </span>
              <span className={cn(isCurrent ? 'font-medium text-ink' : 'text-ink-400')}>{step}</span>
              {index < steps.length - 1 ? (
                <span className="hidden h-px w-6 bg-line sm:block" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
