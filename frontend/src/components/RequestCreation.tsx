import { ArrowRight, Loader2, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiMessage, createRequest } from '../lib/api';
import { attachRequestId } from '../lib/plan';
import type { CreatedRequest, Department } from '../types/api';
import { CopyButton } from './CopyButton';
import { Alert } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface RequestCreationProps {
  department: Department;
  category: string;
  categoryLabel: string;
}

export function RequestCreation({ department, category, categoryLabel }: RequestCreationProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'created'>('idle');
  const [created, setCreated] = useState<CreatedRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onCreate() {
    setState('loading');
    setError(null);
    try {
      const result = await createRequest(department.id, category);
      setCreated(result);
      setState('created');
      attachRequestId(department.id, result.requestId);
    } catch (cause) {
      setError(apiMessage(cause));
      setState('idle');
    }
  }

  return (
    <section aria-labelledby="request-heading" className="rounded-lg border border-line bg-white">
      <div className="border-b border-line px-5 py-4">
        <h2 id="request-heading" className="text-lg">
          Get an anonymous Request ID
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">
          Optional. Create a reference so you can check progress later without an account.
        </p>
      </div>

      <div className="space-y-4 px-5 py-5">
        <ul className="space-y-2 text-sm text-ink-600">
          <li className="flex gap-2">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            We store the department, the support category and the time. Not your words, not your name.
          </li>
          <li className="flex gap-2">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            You receive a short Request ID and a separate tracking code. Both are needed to open it.
          </li>
        </ul>

        {error ? (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        ) : null}

        {state === 'created' && created ? (
          <div className="space-y-4">
            <Alert tone="success">
              <p className="font-medium">Request created for {created.department.name}.</p>
              <p className="mt-1">
                The tracking code is shown once. Save it somewhere private before you leave this page.
              </p>
            </Alert>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded border border-line bg-sand/60 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400">Request ID</p>
                <p className="mt-1 font-display text-xl tracking-wide">{created.requestId}</p>
                <div className="mt-2">
                  <CopyButton value={created.requestId} label="Copy ID" />
                </div>
              </div>
              <div className="rounded border border-line bg-sand/60 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400">
                  Tracking code
                </p>
                <p className="mt-1 break-all font-mono text-xs leading-relaxed">{created.trackingCode}</p>
                <div className="mt-2">
                  <CopyButton value={created.trackingCode} label="Copy code" />
                </div>
              </div>
            </div>

            {created.demonstration ? (
              <Badge tone="caution">Presentation mode: status changes are demonstrations</Badge>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Link
                to="/track"
                state={{ requestId: created.requestId }}
                className="inline-flex h-9 items-center gap-1.5 rounded border border-line bg-white px-3 text-[13px] font-medium text-ink hover:bg-sand"
              >
                Open request tracking <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setCreated(null);
                  setState('idle');
                }}
              >
                Create another
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={onCreate} disabled={state === 'loading'}>
              {state === 'loading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Creating request…
                </>
              ) : (
                <>Create request for {department.name}</>
              )}
            </Button>
            <span className="text-xs text-ink-400">Takes one tap. Your contact details stay with you.</span>
          </div>
        )}

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-400">
          Category: {categoryLabel}. This reference is for you: give it to the department when you contact them, and
          they can match it to your message. StudEase stores no name, and it does not send the request for you.
        </p>
      </div>
    </section>
  );
}
