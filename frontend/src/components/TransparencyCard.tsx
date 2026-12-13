import { Clock, Mail, MapPin, ShieldCheck, Wallet } from 'lucide-react';
import { cn } from '../lib/cn';
import type { Recommendation } from '../types/api';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface TransparencyCardProps {
  recommendation: Recommendation;
  selected: boolean;
  onSelect: (departmentId: number) => void;
}

const MATCH_LABELS: Record<string, string> = {
  PRIMARY: 'Best match',
  SECONDARY: 'Second match',
  BRIDGE: 'Same-day option',
};

export function TransparencyCard({ recommendation, selected, onSelect }: TransparencyCardProps) {
  const { department, matchType, reason } = recommendation;
  const verified = department.verificationStatus === 'VERIFIED';

  return (
    <article
      aria-labelledby={`department-${department.id}`}
      className={cn(
        'rounded-lg border bg-white transition-colors',
        selected ? 'border-accent' : 'border-line',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400">
            {MATCH_LABELS[matchType] ?? 'Match'}
          </p>
          <h3 id={`department-${department.id}`} className="mt-1 text-lg leading-snug">
            {department.name}
          </h3>
          <p className="mt-1 text-sm text-ink-600">{department.categoryLabel}</p>
        </div>
        <Badge tone={verified ? 'accent' : 'caution'}>
          {verified ? 'Verified details' : 'Demonstration data'}
        </Badge>
      </div>

      <div className="space-y-5 px-5 py-5">
        <p className="text-sm leading-relaxed text-ink-600">{department.description}</p>

        <p className="rounded border-l-2 border-accent bg-accent-soft/60 px-3 py-2 text-sm leading-relaxed text-ink-600">
          <span className="font-medium text-ink">Why this team: </span>
          {reason}
        </p>

        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-ink-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Waiting time
            </dt>
            <dd className="mt-1 leading-snug text-ink-600">{department.waitingTime}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-ink-400">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> Cost
            </dt>
            <dd className="mt-1 leading-snug text-ink-600">{department.cost}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-ink-400">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Operating hours
            </dt>
            <dd className="mt-1 leading-snug text-ink-600">{department.operatingHours}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-ink-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Confidentiality
            </dt>
            <dd className="mt-1 leading-snug text-ink-600">{department.confidentialityPolicy}</dd>
          </div>
        </dl>

        {department.services.length > 0 ? (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-400">What they offer</p>
            <ul className="mt-2 grid gap-1.5 text-sm text-ink-600 sm:grid-cols-2">
              {department.services.map((service) => (
                <li key={service} className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {service}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded border border-line bg-sand/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            Your first 10 minutes
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">{department.firstTenMinutes}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-400">Recommended next step</p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-ink">{department.nextStep}</p>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4 text-sm text-ink-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 break-all">
            <Mail className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
            {department.contactEmail ?? 'Email not published'}
          </p>
          <p className="text-xs text-ink-400">
            {department.verificationStatus === 'VERIFIED'
              ? 'Contact details verified by the university.'
              : 'Placeholder address. Verify with your university before sending.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant={selected ? 'primary' : 'outline'} size="sm" onClick={() => onSelect(department.id)}>
            {selected ? 'Selected for your message' : 'Use this team for my message'}
          </Button>
          <a
            href={`/departments/${department.id}`}
            className="rounded px-2 py-1.5 text-sm font-medium text-accent hover:underline"
          >
            Full department details
          </a>
        </div>
      </div>
    </article>
  );
}
