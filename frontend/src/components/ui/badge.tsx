import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'neutral' | 'accent' | 'caution' | 'danger' | 'outline' | 'grape' | 'leaf';

const TONES: Record<Tone, string> = {
  neutral: 'bg-sand text-ink-600',
  accent: 'bg-accent-soft text-accent-dark',
  caution: 'bg-ambercare-soft text-ambercare',
  danger: 'bg-clay-soft text-clay',
  outline: 'border border-line bg-white text-ink-600',
  grape: 'bg-grape-soft text-grape',
  leaf: 'bg-leaf-soft text-leaf',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
