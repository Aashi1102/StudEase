import { useState } from 'react';
import { Link } from 'react-router-dom';

const EXPLORE = [
  { to: '/check-in', label: 'Start check-in' },
  { to: '/departments', label: 'Campus services' },
  { to: '/track', label: 'Track a request' },
  { to: '/my-plan', label: 'My support plan' },
];

const SUPPORT = [
  { to: '/privacy', label: 'Privacy and data' },
  { to: '/#accessibility', label: 'Accessibility' },
  { to: '/urgent', label: 'Urgent help', accent: true },
];

const HEADING = 'mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400';
const LINK = 'text-[15px] text-ink-600 hover:text-ink hover:underline';

export function SiteFooter() {
  const [cleared, setCleared] = useState(false);

  function clearSavedData() {
    try {
      window.localStorage.clear();
    } catch {
      // Storage can be blocked; nothing to clear then.
    }
    setCleared(true);
  }

  return (
    <footer className="mx-auto w-full max-w-content px-4 pb-10 sm:px-6">
      <div className="rounded-xl border border-line bg-sand/70 px-6 py-9 shadow-soft sm:px-9 sm:py-10">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="font-display text-[1.6rem] font-semibold leading-none">StudEase</p>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ink-800">
              Making student support easier.
            </p>
            <p className="mt-1 max-w-xs text-[15px] leading-relaxed text-ink-600">
              Find university support at your own pace. No login required.
            </p>
          </div>

          <nav aria-label="Explore">
            <p className={HEADING}>Explore</p>
            <ul className="space-y-2">
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link className={LINK} to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={HEADING}>Support &amp; privacy</p>
            <ul className="space-y-2">
              {SUPPORT.map((item) => (
                <li key={item.to}>
                  <Link
                    className={item.accent ? 'text-[15px] font-medium text-accent hover:underline' : LINK}
                    to={item.to}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={clearSavedData}
                  className={`${LINK} text-left underline decoration-line underline-offset-2`}
                >
                  Clear saved data
                </button>
                <span aria-live="polite" className="ml-2 text-xs text-ink-400">
                  {cleared ? 'Saved data cleared.' : ''}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-7 border-line" />

        <p className="text-[13px] leading-relaxed text-ink-400">
          Prototype: University service details require verification.
        </p>

        <div className="mt-4 flex flex-col gap-1 text-[13px] text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} StudEase</p>
          <p>Built with care, for students.</p>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-ink-400">
          Not an emergency service. In immediate danger, call 112 in India.
        </p>
      </div>
    </footer>
  );
}
