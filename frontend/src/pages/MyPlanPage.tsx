import { ArrowRight, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/layout/PageShell';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { clearPlan, loadPlan, removePlanItem, type PlanItem } from '../lib/plan';

export default function MyPlanPage() {
  const [items, setItems] = useState<PlanItem[]>(() => loadPlan());

  return (
    <div>
      <PageIntro
        eyebrow="Local to this device"
        title="My plan"
        description="A short list of the teams and next steps you saved. It lives in this browser only and is never sent to the university."
      />

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center">
                <p className="font-medium">Nothing saved yet.</p>
                <p className="mt-1 text-sm text-ink-600">
                  After a check-in, choose a team and use “Save to my plan”.
                </p>
                <Link
                  to="/check-in"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Start a check-in <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <article key={item.id} className="rounded-lg border border-line bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg">{item.departmentName}</h2>
                      <p className="mt-0.5 text-xs text-ink-400">{item.categoryLabel}</p>
                    </div>
                    {item.requestId ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setItems(removePlanItem(item.id));
                        }}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>

                  <div className="mt-3 rounded border border-line bg-sand/60 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-400">
                      Next step
                    </p>
                    <p className="mt-1 text-sm text-ink-600">{item.nextStep}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-400">
                    <span>Saved {new Date(item.savedAt).toLocaleDateString('en-GB')}</span>
                    <div className="flex items-center gap-3">
                      {item.requestId ? (
                        <Link
                          to="/track"
                          state={{ requestId: item.requestId }}
                          className="font-medium text-accent hover:underline"
                        >
                          Track {item.requestId}
                        </Link>
                      ) : null}
                      <Link
                        to={`/departments/${item.departmentId}`}
                        className="font-medium text-accent hover:underline"
                      >
                        Department details
                      </Link>
                      <button
                        type="button"
                        onClick={() => setItems(removePlanItem(item.id))}
                        className="inline-flex items-center gap-1 text-ink-400 hover:text-clay"
                        aria-label={`Remove ${item.departmentName} from my plan`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}

            {items.length > 0 ? (
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setItems(clearPlan())}
                >
                  Clear my plan
                </Button>
              </div>
            ) : null}
          </div>

          <aside className="space-y-4 self-start">
            <Alert tone="info" title="What is stored here">
              The department, the support category, the next step and an optional Request ID. No concern text,
              no name and no tracking code.
            </Alert>
            <div className="rounded-lg border border-line bg-white p-5 text-sm text-ink-600">
              <p className="font-medium text-ink">This list is not a referral.</p>
              <p className="mt-1.5 leading-relaxed">
                Saving a team does not contact them. Use the prepared message or the department&apos;s published
                channel when you are ready.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-white p-5 text-sm text-ink-600">
              <p className="font-medium text-ink">Need to check progress?</p>
              <p className="mt-1.5 leading-relaxed">
                Request tracking needs both the Request ID and the tracking code. The code is never saved in this
                browser.
              </p>
              <Link
                to="/track"
                className="mt-3 inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
              >
                Open request tracking <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
