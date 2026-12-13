import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { usePreferences } from '../../context/PreferencesContext';
import { cn } from '../../lib/cn';
import { buttonStyles } from '../ui/button';

const LINKS: { to: string; label: string; end?: boolean }[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/check-in', label: 'Check in' },
  { to: '/departments', label: 'Departments' },
  { to: '/track', label: 'Track a request' },
  { to: '/my-plan', label: 'My plan' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { calm, toggleCalm } = usePreferences();

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="StudEase start page">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-white"
            aria-hidden="true"
          >
            SE
          </span>
          <span className="font-display text-[19px] font-semibold tracking-tight">StudEase</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-2 text-sm transition-colors',
                  isActive ? 'bg-white font-medium text-accent-dark shadow-soft' : 'text-ink-600 hover:bg-white/70 hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleCalm}
            aria-pressed={calm}
            className="hidden rounded-full border border-line bg-white/70 px-3 py-1.5 text-xs text-ink-600 transition-colors hover:border-accent/50 hover:text-ink sm:inline-flex"
            title="Reduces motion, shadows and visual noise"
          >
            {calm ? 'Calm view on' : 'Calm view'}
          </button>
          <Link to="/check-in" className={cn(buttonStyles({ size: 'sm' }), 'hidden sm:inline-flex')}>
            Start check-in
          </Link>
          <button
            type="button"
            className="rounded p-2 text-ink-600 hover:bg-sand md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-navigation" className="border-t border-line bg-paper/95 md:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-content flex-col px-4 py-3 sm:px-6">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded px-3 py-2.5 text-sm',
                    isActive ? 'bg-sand font-medium' : 'text-ink-600 hover:bg-sand',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/privacy"
              onClick={() => setOpen(false)}
              className="rounded px-3 py-2.5 text-sm text-ink-600 hover:bg-sand"
            >
              Privacy and data
            </NavLink>
            <button
              type="button"
              onClick={toggleCalm}
              aria-pressed={calm}
              className="mt-2 rounded border border-line px-3 py-2 text-left text-sm text-ink-600"
            >
              {calm ? 'Turn calm view off' : 'Turn calm view on'}
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
