import { ArrowRight, CircleCheck, Heart, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonStyles } from '../components/ui/button';
import { cn } from '../lib/cn';

/** Scalloped edge, like a paper sticker. */
function starburst(points = 16, outer = 50, inner = 44): string {
  const coords = Array.from({ length: points * 2 }, (_, index) => {
    const angle = (Math.PI * index) / points;
    const radius = index % 2 === 0 ? outer : inner;
    return `${(50 + radius * Math.cos(angle)).toFixed(2)}% ${(50 + radius * Math.sin(angle)).toFixed(2)}%`;
  });
  return `polygon(${coords.join(', ')})`;
}

const PILLS = [
  { label: 'Demotivated?', className: 'bg-grape text-white', place: 'left-[1%] top-[2%] -rotate-[8deg]' },
  { label: 'Stressed?', className: 'bg-[#E9C3A3] text-ink', place: 'left-[-3%] top-[52%] -rotate-[10deg]' },
  { label: 'Lonely?', className: 'bg-[#F5C445] text-ink', place: 'left-[15%] top-[70%] -rotate-[6deg]' },
  { label: 'Unfulfilled?', className: 'bg-[#E8731F] text-white', place: 'right-[2%] top-[66%] rotate-[6deg]' },
];

function Sticker({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.06em] shadow-soft',
        'sm:px-6 sm:py-3 sm:text-base lg:px-8 lg:py-3.5 lg:text-lg',
        className,
      )}
    >
      {label}
    </span>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FBDFC6]">
      {/* Soft shapes in the background */}
      <div className="decorative pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-32 -top-24 h-80 w-80 rounded-full bg-[#F8D3B4]/70 blur-2xl" />
        <div className="absolute bottom-0 right-0 h-[46%] w-[42%] rounded-tl-[45%] bg-[#F7F1E7]/80" />
      </div>

      <div className="relative">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="StudEase start page">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-white"
              aria-hidden="true"
            >
              SE
            </span>
            <span className="font-display text-[19px] font-semibold tracking-tight">StudEase</span>
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-1 rounded-full border border-white/70 bg-white/90 p-1.5 shadow-soft md:flex"
          >
            <Link
              to="/check-in"
              className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-ink-800"
            >
              Get started
            </Link>
            <Link
              to="/home"
              className="rounded-full px-3.5 py-2 text-[13px] text-ink-600 transition-colors hover:bg-sand hover:text-ink"
            >
              Why StudEase?
            </Link>
            <Link
              to="/departments"
              className="rounded-full px-3.5 py-2 text-[13px] text-ink-600 transition-colors hover:bg-sand hover:text-ink"
            >
              Departments
            </Link>
            <Link
              to="/urgent"
              className="rounded-full px-3.5 py-2 text-[13px] text-ink-600 transition-colors hover:bg-sand hover:text-ink"
            >
              Urgent help
            </Link>
          </nav>

          <Link
            to="/check-in"
            className="inline-flex items-center gap-2 rounded-full bg-grape px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#4A17BC]"
          >
            Start check-in
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </header>

        <main>
          <section className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
            <div className="flex flex-wrap justify-center gap-2 sm:hidden">
              {[...PILLS.slice(0, 3), { label: 'Tired?', className: 'bg-[#F7C9A6] text-ink' }].map((pill) => (
                <Sticker key={pill.label} label={pill.label} className={pill.className} />
              ))}
            </div>

            <div className="relative mt-4 flex min-h-[7rem] items-center justify-center sm:mt-4 sm:min-h-[15rem] lg:min-h-[19rem]">
              <div className="decorative pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
                {PILLS.map((pill) => (
                  <span key={pill.label} className={cn('absolute', pill.place)}>
                    <Sticker label={pill.label} className={pill.className} />
                  </span>
                ))}
                <span className="absolute right-[10%] top-[-4%]">
                  <span
                    className="flex h-28 w-28 items-center justify-center bg-[#F7C9A6] lg:h-36 lg:w-36"
                    style={{ clipPath: starburst() }}
                  >
                    <span className="font-display text-base font-semibold uppercase tracking-[0.06em] lg:text-lg">
                      Tired?
                    </span>
                  </span>
                </span>
              </div>

              <h1 className="relative text-center font-display text-[clamp(5rem,22vw,13rem)] font-semibold leading-[0.82] tracking-[-0.03em] text-ink">
                <span className="sr-only">
                  Feeling overwhelmed, tired or stuck? Find the right support with StudEase.
                </span>
                <span aria-hidden="true" className="italic">
                  Feeling
                </span>
              </h1>
            </div>

            <div className="relative mt-10 rounded-[2.5rem] border border-white/70 bg-white/90 px-6 py-10 text-center shadow-card sm:mt-14 sm:px-12 sm:py-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                Making student support easier.
              </p>
              <h2 className="mt-3 text-[1.6rem] leading-tight sm:text-[2rem]">
                Not sure where to turn? Start here.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-600 sm:text-base">
                Whether it&apos;s academic pressure, financial worries, loneliness, or simply feeling
                overwhelmed, StudEase helps you find the right university support and take your next step,
                at your own pace.
              </p>

              <div className="mt-7 flex flex-col items-center">
                <Link
                  to="/check-in"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#5FDD7C] px-7 text-sm font-semibold text-ink transition-colors hover:bg-[#4ED06C]"
                >
                  Start a check-in
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-ink-600">
                  <li className="flex items-center gap-1.5">
                    <CircleCheck className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    No login required
                  </li>
                  <li className="flex items-center gap-1.5">
                    <UserRound className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    No name needed to explore
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Heart className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    Free to use
                  </li>
                </ul>

                <Link
                  to="/departments"
                  className="mt-5 text-[13px] font-medium text-ink-600 underline underline-offset-4 hover:text-ink"
                >
                  Explore support resources instead
                </Link>
              </div>
            </div>
          </section>
        </main>

        <footer className="relative mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 pb-8 text-center text-[11px] text-ink-400 sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <p>© {new Date().getFullYear()} StudEase</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/privacy" className="hover:text-ink hover:underline">
              Privacy and data
            </Link>
            <Link to="/home" className={cn(buttonStyles({ variant: 'quiet', size: 'sm' }), 'h-7 px-0 text-[11px]')}>
              Full site
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
