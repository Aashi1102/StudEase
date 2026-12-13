import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'info' | 'caution' | 'danger' | 'success';

const TONES: Record<Tone, { box: string; icon: typeof Info }> = {
  info: { box: 'border-line bg-sand text-ink-600', icon: Info },
  caution: { box: 'border-ambercare/30 bg-ambercare-soft text-ambercare', icon: AlertTriangle },
  danger: { box: 'border-clay/30 bg-clay-soft text-clay', icon: AlertTriangle },
  success: { box: 'border-accent/25 bg-accent-soft text-accent-dark', icon: ShieldCheck },
};

interface AlertProps {
  tone?: Tone;
  title?: string;
  children: ReactNode;
  className?: string;
  role?: 'status' | 'alert';
}

export function Alert({ tone = 'info', title, children, className, role }: AlertProps) {
  const { box, icon: Icon } = TONES[tone];
  return (
    <div role={role} className={cn('flex gap-3 rounded border p-3.5 text-sm', box, className)}>
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? 'mt-1' : ''}>{children}</div>
      </div>
    </div>
  );
}
