import { Phone, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { UrgentGuidance } from '../types/api';
import { Badge } from './ui/badge';

export function UrgentGuidancePanel({ guidance }: { guidance: UrgentGuidance }) {
  return (
    <section aria-labelledby="urgent-heading" className="rounded-lg border-2 border-clay/40 bg-white">
      <div className="border-b border-clay/20 bg-clay-soft px-5 py-4">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-clay">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Urgent help
        </p>
        <h2 id="urgent-heading" className="mt-2 text-2xl text-ink">
          {guidance.title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">{guidance.message}</p>
      </div>

      <div className="space-y-5 px-5 py-5">
        <ol className="space-y-3">
          {guidance.steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed text-ink-600">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clay text-[11px] font-semibold text-white"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:${guidance.emergencyNumber}`}
            className="inline-flex h-11 items-center gap-2 rounded bg-clay px-5 text-sm font-medium text-white hover:bg-[#8c3727]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" /> Call {guidance.emergencyNumber}
          </a>
          <a
            href={`tel:${guidance.crisisHelplineNumber}`}
            className="inline-flex h-11 items-center gap-2 rounded border border-line bg-white px-5 text-sm font-medium text-ink hover:bg-sand"
          >
            <Phone className="h-4 w-4" aria-hidden="true" /> {guidance.crisisHelplineNumber} · {guidance.crisisHelplineName}
          </a>
        </div>

        {guidance.urgentDepartment ? (
          <div className="rounded border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">{guidance.urgentDepartment.name}</p>
              <Badge tone="caution">Demonstration data</Badge>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              {guidance.urgentDepartment.description}
            </p>
            <dl className="mt-3 grid gap-2 text-sm text-ink-600 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-[0.06em] text-ink-400">Hours</dt>
                <dd>{guidance.urgentDepartment.operatingHours}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.06em] text-ink-400">Contact email</dt>
                <dd className="break-all">{guidance.urgentDepartment.contactEmail ?? 'Not published'}</dd>
              </div>
            </dl>
            <Link
              to={`/departments/${guidance.urgentDepartment.id}`}
              className="mt-3 inline-block text-sm font-medium text-accent hover:underline"
            >
              See the full emergency card
            </Link>
          </div>
        ) : null}

        <p className="text-xs leading-relaxed text-ink-400">{guidance.notice}</p>
      </div>
    </section>
  );
}
