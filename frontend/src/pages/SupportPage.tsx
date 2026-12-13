import { ArrowRight, BookmarkPlus, Check, Info, Loader2, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { MessageComposer } from '../components/MessageComposer';
import { RequestCreation } from '../components/RequestCreation';
import { TransparencyCard } from '../components/TransparencyCard';
import { UrgentGuidancePanel } from '../components/UrgentGuidancePanel';
import { Alert } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ProgressSteps } from '../components/ui/progress-steps';
import { PageIntro } from '../components/layout/PageShell';
import { useJourney } from '../context/JourneyContext';
import { categoryTitle } from '../lib/categories';
import { savePlanItem } from '../lib/plan';
import { sourceLabel } from '../lib/format';

export default function SupportPage() {
  const { result, checkIn, selectedDepartmentId, selectDepartment, clear } = useJourney();
  const [saved, setSaved] = useState(false);
  const [savedName, setSavedName] = useState<string | null>(null);
  const [showOthers, setShowOthers] = useState(false);

  const allDepartments = useMemo(() => {
    if (!result) {
      return [];
    }
    return [
      ...result.routing.recommendations.map((item) => item.department),
      ...(result.routing.bridge ? [result.routing.bridge.department] : []),
      ...result.routing.otherDepartments,
    ];
  }, [result]);

  if (!result) {
    return <Navigate to="/check-in" replace />;
  }

  if (result.urgent) {
    return (
      <div>
        <PageIntro
          eyebrow="Urgent support"
          title="Let us get you to a person now"
          description="StudEase stopped the usual recommendation steps because your check-in included a safety signal. This pathway does not depend on the AI."
        >
          <div className="mt-6">
            <ProgressSteps steps={['Check in', 'Urgent steps', 'Contact a team']} current={1} />
          </div>
        </PageIntro>
        <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <UrgentGuidancePanel guidance={result.urgent} />
            <aside className="space-y-4 self-start rounded-lg border border-line bg-white p-5">
              <h2 className="text-base">If you can, tell someone</h2>
              <p className="text-sm leading-relaxed text-ink-600">
                A friend, a warden, a family member or a member of staff. You do not need the full story. “I am
                not safe on my own right now” is enough.
              </p>
              <div className="border-t border-line pt-4">
                <Link to="/departments" className="text-sm font-medium text-accent hover:underline">
                  See every support department
                </Link>
              </div>
              <div className="border-t border-line pt-4">
                <Button variant="ghost" size="sm" onClick={clear}>
                  Start a new check-in
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  const selected =
    allDepartments.find((department) => department.id === selectedDepartmentId) ??
    allDepartments[0];

  const categoryLabel = result.classification.categoryLabel ?? categoryTitle(result.classification.category);
  const confidence = Math.round(result.classification.confidence * 100);

  function onSave() {
    if (!selected) {
      return;
    }
    savePlanItem(selected, categoryLabel);
    setSavedName(selected.name);
    setSaved(true);
  }

  return (
    <div>
      <PageIntro
        eyebrow="Your matches"
        title="Two teams that fit what you shared"
        description="Read what each team does, how long it takes, what it costs and what the first ten minutes look like. You choose the one that feels right."
      >
        <div className="mt-6">
          <ProgressSteps steps={['Check in', 'Your matches', 'Message and reference']} current={1} />
        </div>
      </PageIntro>

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="rounded-lg border border-line bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{categoryLabel}</Badge>
                {result.classification.secondaryCategoryLabel ? (
                  <Badge tone="outline">Also: {result.classification.secondaryCategoryLabel}</Badge>
                ) : null}
                <Badge tone="neutral">{sourceLabel(result.classification.source)}</Badge>
                <span className="text-xs text-ink-400">{confidence}% match confidence</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
                {result.classification.explanation}
              </p>
              {result.classification.tags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.classification.tags.map((tag) => (
                    <span key={tag} className="rounded-sm bg-sand px-1.5 py-0.5 text-[11px] text-ink-600">
                      {tag.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              ) : null}
              {!result.meta.aiConfigured ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-400">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Gemini is not configured on this deployment, so the local keyword classifier chose the route.
                </p>
              ) : null}
              {checkIn?.intensity ? (
                <p className="mt-1 text-xs text-ink-400">
                  You rated the weight as {checkIn.intensity} of 5. That number is not sent to the department.
                </p>
              ) : null}
            </div>

            {result.routing.recommendations.map((recommendation) => (
              <TransparencyCard
                key={recommendation.department.id}
                recommendation={recommendation}
                selected={selected?.id === recommendation.department.id}
                onSelect={selectDepartment}
              />
            ))}

            {result.routing.bridge ? (
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <h2 className="text-base">A same-day bridge</h2>
                  <Badge tone="accent">No appointment</Badge>
                </div>
                <TransparencyCard
                  recommendation={result.routing.bridge}
                  selected={selected?.id === result.routing.bridge.department.id}
                  onSelect={selectDepartment}
                />
              </div>
            ) : null}

            <p className="text-xs leading-relaxed text-ink-400">{result.routing.notice}</p>

            {selected ? (
              <>
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-sand/60 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      Your message is prepared for <strong className="font-medium">{selected.name}</strong>.
                    </p>
                    <p className="text-xs text-ink-400">Change the team above at any time.</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={onSave}>
                    {saved ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" /> Saved
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4" aria-hidden="true" /> Save to my plan
                      </>
                    )}
                  </Button>
                </div>

                {saved && savedName ? (
                  <Alert tone="success">
                    <span className="font-medium">{savedName}</span> is in your plan. It stores the team, the
                    category and the next step only.
                    <Link to="/my-plan" className="ml-1 font-medium underline underline-offset-2">
                      Open my plan
                    </Link>
                  </Alert>
                ) : null}

                <MessageComposer department={selected} categoryLabel={categoryLabel} />

                <RequestCreation
                  department={selected}
                  category={result.classification.category}
                  categoryLabel={categoryLabel}
                />
              </>
            ) : (
              <Alert tone="caution">No department is currently available. Please try again later.</Alert>
            )}

            {result.routing.otherDepartments.length > 0 ? (
              <section className="rounded-lg border border-line bg-white">
                <button
                  type="button"
                  onClick={() => setShowOthers((value) => !value)}
                  aria-expanded={showOthers}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span>
                    <span className="block font-medium">
                      Explore the other {result.routing.otherDepartments.length} departments
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-400">
                      Only if the two matches do not fit.
                    </span>
                  </span>
                  <span className="text-sm text-accent">{showOthers ? 'Hide' : 'Show'}</span>
                </button>
                {showOthers ? (
                  <ul className="divide-y divide-line border-t border-line">
                    {result.routing.otherDepartments.map((department) => (
                      <li key={department.id}>
                        <Link
                          to={`/departments/${department.id}`}
                          className="flex items-start justify-between gap-4 px-5 py-3 hover:bg-sand/60"
                        >
                          <span>
                            <span className="block text-sm font-medium">{department.name}</span>
                            <span className="mt-0.5 block text-xs text-ink-400">
                              {department.waitingTime}
                            </span>
                          </span>
                          <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
          </div>

          <aside className="space-y-4 self-start lg:sticky lg:top-6">
            <div className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-base">Your route from here</h2>
              <ol className="mt-3 space-y-3 text-sm text-ink-600">
                <li className="flex gap-2">
                  <span className="font-display text-xs font-semibold text-accent">01</span>
                  Pick the team that fits. Both cards show the same facts.
                </li>
                <li className="flex gap-2">
                  <span className="font-display text-xs font-semibold text-accent">02</span>
                  Edit the prepared message until it sounds like you.
                </li>
                <li className="flex gap-2">
                  <span className="font-display text-xs font-semibold text-accent">03</span>
                  Send it yourself, or keep an anonymous Request ID.
                </li>
              </ol>
              <div className="mt-4 border-t border-line pt-4">
                <Link
                  to="/check-in"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Add more detail <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="rounded-lg border border-line bg-sand/60 p-5">
              <h2 className="text-sm font-medium">What the department sees</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                If you create a Request ID: a reference, the category and the team. They do not see your
                check-in text, your intensity rating or your identity.
              </p>
            </div>

            <div className="rounded-lg border border-line bg-white p-5">
              <h2 className="text-sm font-medium">Not sure this is serious enough?</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                You do not have to prove anything to ask. Services expect students to arrive unsure. If the
                concern grows, the urgent help link stays at the top of every page.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
