import { Check } from 'lucide-react';
import { formatDateTime } from '../lib/format';
import { cn } from '../lib/cn';
import type { RequestStatus, StatusEvent } from '../types/api';

const STEPS: { status: RequestStatus; label: string }[] = [
  { status: 'SUBMITTED', label: 'Submitted' },
  { status: 'RECEIVED', label: 'Received by department' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'ACTION_REQUIRED', label: 'Action required' },
  { status: 'RESOLVED', label: 'Resolved' },
];

interface StatusTimelineProps {
  current: RequestStatus;
  events: StatusEvent[];
}

export function StatusTimeline({ current, events }: StatusTimelineProps) {
  const currentIndex = STEPS.findIndex((step) => step.status === current);

  return (
    <ol className="space-y-0">
      {STEPS.map((step, index) => {
        const done = index < currentIndex;
        const isCurrent = index === currentIndex;
        const event = events.find((item) => item.status === step.status);
        return (
          <li key={step.status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-semibold',
                  done && 'border-accent bg-accent text-white',
                  isCurrent && 'border-accent bg-white text-accent',
                  !done && !isCurrent && 'border-line bg-white text-ink-400',
                )}
                aria-hidden="true"
              >
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              {index < STEPS.length - 1 ? (
                <span className={cn('h-10 w-px', done ? 'bg-accent' : 'bg-line')} aria-hidden="true" />
              ) : null}
            </div>
            <div className="pb-5">
              <p
                className={cn(
                  'text-sm font-medium',
                  isCurrent ? 'text-ink' : done ? 'text-ink-600' : 'text-ink-400',
                )}
              >
                {step.label}
                {isCurrent ? <span className="ml-2 text-xs font-normal text-ink-400">Current stage</span> : null}
              </p>
              {event ? (
                <>
                  <p className="mt-0.5 text-xs text-ink-400">{formatDateTime(event.at)}</p>
                  {event.note ? <p className="mt-1 text-xs leading-relaxed text-ink-600">{event.note}</p> : null}
                </>
              ) : (
                <p className="mt-0.5 text-xs text-ink-400">Not reached yet</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
