import { ArrowRight, Loader2, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PresenterControls } from '../components/PresenterControls';
import { StatusTimeline } from '../components/StatusTimeline';
import { PageIntro } from '../components/layout/PageShell';
import { Alert } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Field, Input } from '../components/ui/field';
import { usePresenterKey } from '../context/PresenterKeyContext';
import { apiMessage, demoUpdateStatus, trackRequest } from '../lib/api';
import { formatDateTime } from '../lib/format';
import type { RequestStatus, TrackedRequest } from '../types/api';

const DEMO_STATUSES: { status: RequestStatus; label: string }[] = [
  { status: 'SUBMITTED', label: 'Submitted' },
  { status: 'RECEIVED', label: 'Received' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'ACTION_REQUIRED', label: 'Action required' },
  { status: 'RESOLVED', label: 'Resolved' },
];

export default function TrackPage() {
  const location = useLocation();
  const initialRequestId = (location.state as { requestId?: string } | null)?.requestId ?? '';
  const { presenterKey } = usePresenterKey();

  const [requestId, setRequestId] = useState(initialRequestId);
  const [trackingCode, setTrackingCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ requestId?: string; trackingCode?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tracked, setTracked] = useState<TrackedRequest | null>(null);
  const [demoBusy, setDemoBusy] = useState<RequestStatus | null>(null);

  function validate(): boolean {
    const nextErrors: { requestId?: string; trackingCode?: string } = {};
    if (!/^CC-[0-9]{4}$/.test(requestId.trim().toUpperCase())) {
      nextErrors.requestId = 'Use the ID from your request, for example CC-4821.';
    }
    if (trackingCode.trim().length < 16) {
      nextErrors.trackingCode = 'Paste the full tracking code you saved.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function onLookup(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!validate()) {
      return;
    }
    setLoading(true);
    try {
      const result = await trackRequest(requestId.trim().toUpperCase(), trackingCode.trim());
      setTracked(result);
    } catch (cause) {
      setError(apiMessage(cause));
      setTracked(null);
    } finally {
      setLoading(false);
    }
  }

  async function onSimulate(status: RequestStatus) {
    if (!tracked) {
      return;
    }
    setDemoBusy(status);
    setError(null);
    try {
      const next = await demoUpdateStatus(tracked.requestId, status);
      setTracked(next);
    } catch (cause) {
      setError(apiMessage(cause));
    } finally {
      setDemoBusy(null);
    }
  }

  return (
    <div>
      <PageIntro
        eyebrow="Request tracking"
        title="Check a request without an account"
        description="Enter the short Request ID and the separate tracking code you saved. Both are needed, so a Request ID alone never opens private information."
      />

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
          <form onSubmit={onLookup} noValidate className="space-y-4 rounded-lg border border-line bg-white p-5">
            <h2 className="text-lg">Your reference</h2>

            <Field id="request-id" label="Request ID" error={fieldErrors.requestId}>
              <Input
                id="request-id"
                value={requestId}
                onChange={(event) => setRequestId(event.target.value.toUpperCase())}
                placeholder="CC-4821"
                autoComplete="off"
                inputMode="text"
                maxLength={7}
                aria-invalid={Boolean(fieldErrors.requestId)}
                aria-describedby={fieldErrors.requestId ? 'request-id-error' : undefined}
              />
            </Field>

            <Field
              id="tracking-code"
              label="Tracking code"
              hint="The long code shown once when the request was created."
              error={fieldErrors.trackingCode}
            >
              <Input
                id="tracking-code"
                value={trackingCode}
                onChange={(event) => setTrackingCode(event.target.value)}
                placeholder="Paste your tracking code"
                autoComplete="off"
                spellCheck={false}
                className="font-mono text-xs"
                aria-invalid={Boolean(fieldErrors.trackingCode)}
              />
            </Field>

            {error ? (
              <Alert tone="danger" role="alert">
                {error}
              </Alert>
            ) : null}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking…
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" /> Check status
                </>
              )}
            </Button>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Requests are looked up over a rate-limited connection. The code is checked against a stored hash,
              never against plain text.
            </p>

            <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-400">
              Lost the code? A new code cannot be issued, because we cannot prove who you are without it. Make a
              new request, or contact the department directly.
            </p>
          </form>

          <div className="space-y-5">
            {!tracked && !loading ? (
              <div className="rounded-lg border border-dashed border-line bg-white/60 p-8">
                <h2 className="text-lg">What you will see</h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-600">
                  <li>The current stage, from submitted to resolved.</li>
                  <li>The department that holds your request and their suggested next step.</li>
                  <li>Timestamps for every status change.</li>
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-ink-400">
                  No request yet? You can create one at the end of the check-in without giving your name.
                </p>
                <Link
                  to="/check-in"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Start a check-in <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : null}

            {tracked ? (
              <section className="rounded-lg border border-line bg-white" aria-labelledby="status-heading">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400">
                      Request {tracked.requestId}
                    </p>
                    <h2 id="status-heading" className="mt-1 text-xl">
                      {tracked.statusLabel}
                    </h2>
                    <p className="mt-1 text-sm text-ink-600">{tracked.department.name}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge tone={tracked.status === 'RESOLVED' ? 'accent' : 'neutral'}>
                      Stage {tracked.statusStep} of {tracked.statusTotalSteps}
                    </Badge>
                    {tracked.demonstration ? <Badge tone="caution">Demonstration request</Badge> : null}
                  </div>
                </div>

                <div className="grid gap-6 px-5 py-5 md:grid-cols-[1fr_240px]">
                  <div>
                    <h3 className="text-sm font-medium">Progress</h3>
                    <div className="mt-3">
                      <StatusTimeline current={tracked.status} events={tracked.timeline} />
                    </div>
                  </div>
                  <aside className="space-y-4 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-[0.06em] text-ink-400">Next step</p>
                      <p className="mt-1 leading-relaxed text-ink-600">{tracked.nextStep}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.06em] text-ink-400">Created</p>
                      <p className="mt-1 text-ink-600">{formatDateTime(tracked.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.06em] text-ink-400">Last update</p>
                      <p className="mt-1 text-ink-600">{formatDateTime(tracked.updatedAt)}</p>
                    </div>
                    <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-400">
                      {tracked.notice}
                    </p>
                  </aside>
                </div>

                {tracked.demonstration ? (
                  <div className="border-t border-line bg-sand/60 px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-medium">Presentation status trigger</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                          Changes here are demonstrations. They are not departmental responses and are labelled
                          as such in the history.
                        </p>
                      </div>
                      <PresenterControls />
                    </div>

                    {presenterKey ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {DEMO_STATUSES.map((option) => (
                          <Button
                            key={option.status}
                            size="sm"
                            variant={tracked.status === option.status ? 'primary' : 'outline'}
                            disabled={demoBusy !== null}
                            onClick={() => onSimulate(option.status)}
                          >
                            {demoBusy === option.status ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : null}
                            {option.label}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-ink-400">
                        Set the presenter key to use these controls.
                      </p>
                    )}
                  </div>
                ) : null}
              </section>
            ) : null}

            {error && tracked ? (
              <Alert tone="danger" role="alert">
                {error}
              </Alert>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
