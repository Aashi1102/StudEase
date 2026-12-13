import { ArrowRight, Phone, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/layout/PageShell';
import { Alert } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { buttonStyles } from '../components/ui/button';
import { useDepartments } from '../hooks/useDepartments';

const STEPS = [
  'If you or someone else is in immediate danger, call 112 now or go to the nearest emergency department.',
  'Tell a person near you that you need help, and stay with them. You do not need to explain everything.',
  'Contact campus Emergency Support Services. Their details are in the demonstration catalogue below.',
  'If you need to talk to a trained listener, the national Tele-MANAS helpline is available on 14416.',
];

export default function UrgentPage() {
  const { departments, loading } = useDepartments();
  const emergency = departments.find((department) => department.code === 'EMERGENCY_SUPPORT');

  return (
    <div>
      <PageIntro
        eyebrow="Urgent help"
        title="Your safety comes first"
        description="This page is always available and does not depend on the AI or on a request. StudEase cannot send help to you."
      />

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="rounded-lg border-2 border-clay/40 bg-white p-5">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-clay">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Immediate steps
              </p>
              <ol className="mt-4 space-y-3">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-ink-600">
                    <span
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clay text-[11px] font-semibold text-white"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex flex-wrap gap-3">
                <a href="tel:112" className={buttonStyles({ variant: 'danger', size: 'lg' })}>
                  <Phone className="h-4 w-4" aria-hidden="true" /> Call 112
                </a>
                <a href="tel:14416" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                  <Phone className="h-4 w-4" aria-hidden="true" /> Call 14416 · Tele-MANAS
                </a>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ink-400">
               112 is the public emergency number in India. Tele-MANAS is a national mental health helpline.
                Both are public services, not university numbers. Campus phone numbers must be verified by your
                university.
              </p>
            </div>

            <div className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-lg">Campus Emergency Support Services</h2>
              {loading ? (
                <p className="mt-2 text-sm text-ink-400" role="status">
                  Loading campus details…
                </p>
              ) : emergency ? (
                <>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone="caution">Demonstration data</Badge>
                    <span className="text-xs text-ink-400">{emergency.operatingHours}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{emergency.description}</p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs uppercase tracking-[0.06em] text-ink-400">Contact email</dt>
                      <dd className="mt-0.5 break-all text-ink-600">
                        {emergency.contactEmail ?? 'Not published'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-[0.06em] text-ink-400">Campus phone</dt>
                      <dd className="mt-0.5 text-ink-600">
                        {emergency.contactPhone ?? 'Not published in this demonstration catalogue'}
                      </dd>
                    </div>
                  </dl>
                  <Link
                    to={`/departments/${emergency.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  >
                    Full emergency card <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-ink-600">
                  Campus emergency details are unavailable right now. Use the public emergency number above.
                </p>
              )}
            </div>

            <Alert tone="caution" title="What StudEase cannot do">
              StudEase does not monitor this page, cannot see that you opened it, and cannot send a person to
              you. Only a call or a message to an emergency service can start a response.
            </Alert>
          </div>

          <aside className="space-y-4 self-start">
            <div className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-base">Prefer to prepare words first?</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                The check-in includes a safety question. If you tick it, StudEase skips normal
                recommendations and shows these urgent steps.
              </p>
              <Link to="/check-in" className={buttonStyles({ variant: 'outline', className: 'mt-4 w-full' })}>
                Open the check-in
              </Link>
            </div>
            <div className="rounded-lg border border-line bg-sand/60 p-5">
              <h2 className="text-sm font-medium">If you are supporting someone else</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                Stay with them if it is safe to do so. Ask directly whether they are thinking of ending their
                life; asking does not increase risk. Help them call a service, and do not promise secrecy you
                cannot keep.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-white p-5 text-xs leading-relaxed text-ink-400">
              If you are a student in India, you can also contact the campus emergency team through your
              university&apos;s official security number. Verify it on the official site.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
