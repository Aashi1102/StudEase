import { ArrowRight, Check, CircleCheck, Heart, Loader2, RefreshCw, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { buttonStyles } from '../components/ui/button';
import { useDepartments } from '../hooks/useDepartments';
import { cn } from '../lib/cn';

const FEELING_PILLS = [
  { label: 'Demotivated?', className: 'bg-grape text-white -rotate-[6deg]' },
  { label: 'Stressed?', className: 'bg-[#E9C3A3] text-ink -rotate-[4deg]' },
  { label: 'Lonely?', className: 'bg-[#F5C445] text-ink rotate-[3deg]' },
  { label: 'Unfulfilled?', className: 'bg-[#E8731F] text-white rotate-[5deg]' },
];

const STEPS = [
  {
    number: '01',
    title: 'Say what is going on',
    body: 'Tap a card or write a few lines. No name, no student ID, no account. A slider shows how heavy it feels tonight.',
  },
  {
    number: '02',
    title: 'See the team that fits',
    body: 'StudEase classifies the concern on the server and applies fixed routing rules. You see why each team is suggested.',
  },
  {
    number: '03',
    title: 'Know what comes next',
    body: 'Waiting time, cost, confidentiality and the first ten minutes. Prepare a message, then send it yourself or keep a reference.',
  },
];

const TRANSPARENCY = [
  {
    label: 'Waiting time',
    body: 'Every card states the expected wait. If the university has not confirmed it, we label the value as demonstration data.',
  },
  {
    label: 'Cost',
    body: 'Most services are free for enrolled students. Each card says what the service charges, and what still depends on eligibility.',
  },
  {
    label: 'Confidentiality',
    body: 'Cards explain who sees what, and the safety limits. We never promise more confidentiality than the department confirms.',
  },
  {
    label: 'The first ten minutes',
    body: 'A short preview of the first conversation, so you are not walking in blind.',
  },
];

const ASSURANCES = [
  { icon: CircleCheck, label: 'No login required' },
  { icon: UserRound, label: 'No name needed to explore' },
  { icon: Heart, label: 'Free to use' },
];

const CARD = 'rounded-[2rem] border border-white/70 bg-white/90 shadow-card';

export default function HomePage() {
  const { departments, notice, loading, error, reload } = useDepartments();
  const examplePrimary = departments.find((department) => department.code === 'ACADEMIC_COUNSELLING');
  const exampleSecondary = departments.find((department) => department.code === 'STUDENT_WELLBEING');
  const exampleBridge = departments.find((department) => department.code === 'FACULTY_MENTORING');

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#FBDFC6]">
        <div className="decorative pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-[#F8D3B4]/70 blur-2xl" />
          <div className="absolute bottom-0 left-1/4 h-40 w-40 rounded-full bg-[#F5C445]/25 blur-2xl" />
        </div>

        <div className="relative mx-auto max-w-content px-4 pb-14 pt-10 sm:px-6 lg:pb-20 lg:pt-14">
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div>
              <div className="decorative flex flex-wrap items-center gap-2">
                <span className="decorative font-display text-2xl italic text-ink-800">Feeling</span>
                {FEELING_PILLS.map((pill) => (
                  <span
                    key={pill.label}
                    className={cn(
                      'inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] shadow-soft',
                      pill.className,
                    )}
                  >
                    {pill.label}
                  </span>
                ))}
              </div>

              <h1 className="mt-6 text-[2.5rem] leading-[1.02] tracking-[-0.02em] sm:text-[3.2rem] lg:text-[3.8rem]">
                Find the right support,{' '}
                <span className="italic text-accent">without the runaround.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-600 sm:text-base">
                It is Sunday night. Two assignments are late, sleep is gone, and twelve department websites do
                not tell you where to start. StudEase asks a few simple questions, then shows the team that
                fits, what it costs, how long it takes, and what happens when you walk in.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/check-in"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#5FDD7C] px-7 text-sm font-semibold text-ink transition-colors hover:bg-[#4ED06C]"
                >
                  Start a calm check-in
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/departments" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                  See all 12 departments
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-600">
                {ASSURANCES.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <aside aria-label="Example support route" className={cn(CARD, 'text-center lg:text-left')}>
              <div className="flex flex-wrap items-center justify-center gap-3 border-b border-line px-5 py-4 sm:px-7 lg:justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  An example route
                </p>
                <Badge tone="caution">Demonstration catalogue</Badge>
              </div>

              <div className="px-5 py-6 sm:px-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  What a student might say
                </p>
                <blockquote className="mt-2 font-display text-lg italic leading-snug text-ink">
                  “I am falling behind on two assignments and I am struggling to sleep.”
                </blockquote>

                <div className="mt-5 space-y-3">
                  {[examplePrimary, exampleSecondary].map((department, index) => (
                    <div
                      key={department?.code ?? index}
                      className="rounded-2xl border border-line bg-paper/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium leading-snug">
                          {department?.name ??
                            (index === 0 ? 'Academic Counselling' : 'Student Wellbeing Services')}
                        </p>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]',
                            index === 0 ? 'bg-leaf-soft text-leaf' : 'bg-sand text-ink-600',
                          )}
                        >
                          {index === 0 ? 'Best match' : 'Second match'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-400">
                        {department?.categoryLabel ??
                          (index === 0 ? 'Academic pressure' : 'Emotional wellbeing')}
                      </p>
                      <p className="mt-1.5 text-xs text-ink-600">
                        {department?.waitingTime ?? 'Waiting time shown from the catalogue'}
                      </p>
                    </div>
                  ))}

                  <p className="rounded-2xl border border-dashed border-accent/40 bg-accent-soft/40 px-4 py-3 text-xs leading-relaxed text-accent-dark">
                    Same-day bridge: {exampleBridge?.name ?? 'Faculty Mentoring'}.{' '}
                    {exampleBridge?.waitingTime ?? 'No appointment needed while you wait.'}
                  </p>
                </div>

                <p className="mt-5 border-t border-line pt-3 text-[11px] leading-relaxed text-ink-400">
                  Waiting times and contact details come from the demonstration catalogue. Your university must
                  verify them.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="mx-auto max-w-content px-4 py-16 sm:px-6" aria-labelledby="how-heading">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">How it works</p>
          <h2 id="how-heading" className="mt-3 text-[1.9rem] leading-tight sm:text-[2.4rem]">
            Three steps, <span className="italic text-accent">no maze.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
            The portal does one job: get you to the right team with enough information to make the first
            contact easier.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className={cn(CARD, 'p-6 sm:p-7')}>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft font-display text-sm font-semibold text-accent-dark">
                {step.number}
              </span>
              <h3 className="mt-4 text-xl">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Transparency */}
      <section className="border-y border-line bg-sand/70" aria-labelledby="transparency-heading">
        <div className="mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">Nothing hidden</p>
            <h2 id="transparency-heading" className="mt-3 text-[1.9rem] leading-tight sm:text-[2.4rem]">
              You should know what happens <span className="italic text-accent">before you walk in.</span>
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-600">
              Asking for help is hard enough. Every recommendation shows the practical facts first, and says
              clearly when a detail is still unverified.
            </p>
            <Link
              to="/departments"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-800"
            >
              Browse the full catalogue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <dl className={cn(CARD, 'divide-y divide-line px-6 py-2 sm:px-8')}>
            {TRANSPARENCY.map((item) => (
              <div key={item.label} className="grid gap-1.5 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
                <dt className="text-sm font-semibold">{item.label}</dt>
                <dd className="text-sm leading-relaxed text-ink-600">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-content px-4 py-16 sm:px-6" aria-labelledby="departments-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">One catalogue</p>
            <h2 id="departments-heading" className="mt-3 text-[1.9rem] leading-tight sm:text-[2.4rem]">
              Twelve teams, <span className="italic text-accent">in one place.</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-ink-400">
            {notice || 'Serving details are demonstration data until the university verifies them.'}
          </p>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-clay/30 bg-clay-soft p-4 text-sm text-clay">
            <p>{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
            </button>
          </div>
        ) : null}

        {loading ? (
          <p className="mt-6 flex items-center gap-2 text-sm text-ink-400" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading the catalogue…
          </p>
        ) : null}

        {!loading && !error ? (
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <li key={department.id}>
                <Link
                  to={`/departments/${department.id}`}
                  className={cn(
                    CARD,
                    'group flex h-full flex-col justify-between gap-2 p-5 transition-transform hover:-translate-y-0.5',
                  )}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                    {department.categoryLabel}
                  </span>
                  <span className="font-display text-lg font-semibold leading-snug">{department.name}</span>
                  <span className="flex items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-600">
                    {department.waitingTime}
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Privacy */}
      <section className="border-y border-line bg-[#FBDFC6]" aria-labelledby="privacy-heading">
        <div className="mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              Privacy by default
            </p>
            <h2 id="privacy-heading" className="mt-3 text-[1.9rem] leading-tight sm:text-[2.4rem]">
              We ask for less, <span className="italic text-accent">so there is less to lose.</span>
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
              Your check-in text is used once, on our server, to choose a category. It is not saved with a
              request and it never goes to your browser&apos;s local storage.
            </p>
            <Link to="/privacy" className={cn(buttonStyles({ variant: 'outline', size: 'lg' }), 'mt-6')}>
              Read exactly what is stored
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className={cn(CARD, 'p-6')}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-leaf">Stored</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-600">
                <li>Routing category and chosen department</li>
                <li>Optional Request ID and status history</li>
                <li>A hash of the tracking code, never the code</li>
              </ul>
            </div>
            <div className={cn(CARD, 'p-6')}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-accent">Never asked</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-600">
                <li>Your name or student number</li>
                <li>Your email or phone number</li>
                <li>Free-text concern on a saved request</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Accessibility */}
      <section id="accessibility" className="mx-auto max-w-content px-4 py-16 sm:px-6">
        <div className={cn(CARD, 'grid gap-8 p-6 sm:p-9 lg:grid-cols-2 lg:gap-12')}>
          <div>
            <h2 className="text-[1.7rem] leading-tight sm:text-[2rem]">
              Built to stay usable <span className="italic text-accent">when you are exhausted.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Large tap targets, visible focus, plain sentences and a keyboard path through every step. Turn
              on calm view from the header to remove motion, shadows and visual noise.
            </p>
          </div>
          <ul className="grid gap-2.5 text-sm text-ink-600 sm:grid-cols-2">
            {[
              'Calm view toggle',
              'Reduced-motion support',
              'Screen-reader labels on forms',
              'WCAG AA colour contrast target',
              'No time limits',
              'Nothing to remember but a code',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="mx-auto max-w-content px-4 pb-6 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 sm:px-10">
          <div className="decorative pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#E8731F]/25 blur-2xl" />
            <div className="absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-grape/25 blur-2xl" />
          </div>
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[1.7rem] leading-tight text-paper sm:text-[2rem]">
                Start with one card. <span className="italic">You can stop at any point.</span>
              </h2>
              <p className="mt-2 text-sm text-paper/70">No account. No name. Just a clearer next step.</p>
            </div>
            <Link
              to="/check-in"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#5FDD7C] px-6 text-sm font-semibold text-ink transition-colors hover:bg-[#4ED06C]"
            >
              Start a check-in <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
