import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProgressSteps } from '../components/ui/progress-steps';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Label, Textarea } from '../components/ui/field';
import { PageIntro } from '../components/layout/PageShell';
import { useJourney } from '../context/JourneyContext';
import { apiMessage, postTriage } from '../lib/api';
import { CHECK_IN_CARDS, INTENSITY_LABELS } from '../lib/categories';
import { cn } from '../lib/cn';
import type { ConcernCategory } from '../types/api';

export default function CheckInPage() {
  const navigate = useNavigate();
  const { setResult } = useJourney();
  const [selected, setSelected] = useState<ConcernCategory | null>(null);
  const [text, setText] = useState('');
  const [intensity, setIntensity] = useState(3);
  const [danger, setDanger] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!selected && !text.trim() && !danger) {
      setError('Choose a card or write a few words. That is all we need to start.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload = {
        primaryConcern: selected,
        concernText: text.trim() ? text.trim() : undefined,
        intensity,
        immediateDanger: danger,
      };
      const result = await postTriage(payload);
      setResult(payload, result);
      navigate('/support');
    } catch (cause) {
      setError(apiMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageIntro
        eyebrow="Calm check-in"
        title="What is on your mind tonight?"
        description="There is no right way to answer. Choose the card that feels closest, add words only if you want to. You can continue without giving your name."
      >
        <div className="mt-6">
          <ProgressSteps steps={['Check in', 'Your matches', 'Message and reference']} current={0} />
        </div>
      </PageIntro>

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <form onSubmit={onSubmit} noValidate className="space-y-8">
            <fieldset>
              <legend className="text-[15px] font-medium">Pick the closest concern</legend>
              <p className="mt-1 text-sm text-ink-600">One card is enough. You can change it before you continue.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {CHECK_IN_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = selected === card.category;
                  return (
                    <button
                      key={card.category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelected(active ? null : card.category);
                        setError(null);
                      }}
                      className={cn(
                        'group flex items-start gap-3 rounded-lg border p-4 text-left transition-colors',
                        active
                          ? 'border-accent bg-accent-soft/60'
                          : 'border-line bg-white hover:border-ink-400',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded border',
                          active ? 'border-accent bg-white text-accent' : 'border-line bg-sand text-ink-600',
                        )}
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-medium leading-snug">
                          {card.title}
                          {active ? <Check className="h-4 w-4 text-accent" aria-hidden="true" /> : null}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-ink-600">
                          {card.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <Label htmlFor="concern-text">Tell us a little more (optional)</Label>
              <Textarea
                id="concern-text"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
                maxLength={1500}
                rows={5}
                aria-describedby="concern-text-hint"
                placeholder="For example: I am falling behind on two assignments and I am struggling to sleep."
              />
              <div className="mt-1.5 flex items-start justify-between gap-4">
                <p id="concern-text-hint" className="text-xs leading-relaxed text-ink-400">
                  Used once to choose a category. Not saved with a request, not stored in your browser.
                </p>
                <p className="shrink-0 text-xs text-ink-400">{text.length}/1500</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="intensity" className="mb-0">
                  How heavy does it feel?
                </Label>
                <span className="text-sm text-ink-600" aria-live="polite">
                  {intensity} / 5 · {INTENSITY_LABELS[intensity]}
                </span>
              </div>
              <input
                id="intensity"
                type="range"
                min={1}
                max={5}
                step={1}
                value={intensity}
                onChange={(event) => setIntensity(Number(event.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-accent"
                aria-describedby="intensity-hint"
              />
              <div className="mt-2 flex justify-between text-[11px] text-ink-400" id="intensity-hint">
                <span>Manageable</span>
                <span>Overwhelming</span>
              </div>
            </div>

            <div className="rounded-lg border border-clay/30 bg-clay-soft/60 p-4">
              <div className="flex items-start gap-3">
                <input
                  id="danger"
                  type="checkbox"
                  checked={danger}
                  onChange={(event) => setDanger(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-clay text-clay accent-clay"
                />
                <div>
                  <Label htmlFor="danger" className="mb-0 text-clay">
                    I may be in immediate danger
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-clay/90">
                    Choosing this skips the normal recommendations and shows urgent steps. You can also{' '}
                    <Link to="/urgent" className="font-medium underline underline-offset-2">
                      open urgent help now
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>

            {error ? (
              <Alert tone="danger" role="alert">
                {error}
              </Alert>
            ) : null}

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Finding the right team…
                  </>
                ) : (
                  <>
                    Find support <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
              <p className="text-xs text-ink-400">You can stop here. Nothing is submitted until you continue.</p>
            </div>
          </form>

          <aside className="space-y-4 self-start rounded-lg border border-line bg-white p-5">
            <h2 className="text-base">Before you start</h2>
            <ul className="space-y-3 text-sm leading-relaxed text-ink-600">
              <li>No account, name, student number or email is needed.</li>
              <li>Two matches are shown first, not all twelve, so the choice stays small.</li>
              <li>Urgent help is always one tap away at the top of the page.</li>
              <li>Nothing is emailed, and nothing is sent to a department until you contact them.</li>
            </ul>
            <div className="border-t border-line pt-4">
              <p className="text-xs leading-relaxed text-ink-400">
                StudEase helps you find support. It does not diagnose or decide whether your situation is
                serious enough.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
