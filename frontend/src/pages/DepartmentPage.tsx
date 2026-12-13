import { ArrowLeft, Loader2, Mail, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageIntro } from '../components/layout/PageShell';
import { Alert } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { buttonStyles } from '../components/ui/button';
import { apiMessage, fetchDepartment } from '../lib/api';
import type { Department } from '../types/api';

export default function DepartmentPage() {
  const { id } = useParams();
  const [department, setDepartment] = useState<Department | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchDepartment(id ?? '')
      .then((data) => {
        if (active) {
          setDepartment(data);
        }
      })
      .catch((cause) => {
        if (active) {
          setError(apiMessage(cause));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-content items-center gap-2 px-4 py-16 text-sm text-ink-400 sm:px-6">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading department…
      </div>
    );
  }

  if (error || !department) {
    return (
      <div className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <Alert tone="danger" role="alert">
          {error ?? 'That department was not found.'}
        </Alert>
        <Link to="/departments" className={buttonStyles({ variant: 'outline', className: 'mt-4' })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the catalogue
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageIntro eyebrow={department.categoryLabel} title={department.name} description={department.description}>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone={department.verificationStatus === 'VERIFIED' ? 'accent' : 'caution'}>
            {department.verificationLabel}
          </Badge>
          {department.zeroWaitBridge ? <Badge tone="outline">Same-day option</Badge> : null}
        </div>
      </PageIntro>

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <Link to="/departments" className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All departments
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Before you approach</h2>
              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                  <dt className="font-medium">Waiting time</dt>
                  <dd className="text-ink-600">{department.waitingTime}</dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                  <dt className="font-medium">Cost</dt>
                  <dd className="text-ink-600">{department.cost}</dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                  <dt className="font-medium">Confidentiality</dt>
                  <dd className="text-ink-600">{department.confidentialityPolicy}</dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                  <dt className="font-medium">Operating hours</dt>
                  <dd className="text-ink-600">{department.operatingHours}</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Your first 10 minutes</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{department.firstTenMinutes}</p>
              <div className="mt-4 rounded border border-accent/20 bg-accent-soft/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">Next step</p>
                <p className="mt-1 text-sm font-medium leading-relaxed">{department.nextStep}</p>
              </div>
            </section>

            <section className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">What they offer</h2>
              <ul className="mt-3 grid gap-2 text-sm text-ink-600 sm:grid-cols-2">
                {department.services.map((service) => (
                  <li key={service} className="flex gap-2">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    {service}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-4 self-start">
            <div className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-base">Contact</h2>
              <ul className="mt-3 space-y-3 text-sm text-ink-600">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  <span className="break-all">{department.contactEmail ?? 'Email not published'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  <span>{department.contactPhone ?? 'Phone not published in this demonstration catalogue'}</span>
                </li>
              </ul>
              {department.verificationStatus !== 'VERIFIED' ? (
                <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-ink-400">
                  These details are placeholders. Confirm the channel on your university&apos;s official site
                  before you send anything.
                </p>
              ) : null}
            </div>

            <Link
              to="/check-in"
              className={buttonStyles({ className: 'w-full' })}
            >
              Check in to get a personal route
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
