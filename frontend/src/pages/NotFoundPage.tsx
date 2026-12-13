import { Link } from 'react-router-dom';
import { buttonStyles } from '../components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">Page not found</p>
      <h1 className="mt-3 text-3xl">That page does not exist</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">
        The link may be old, or the address may have a typing error. You can still start a check-in or open the
        department catalogue.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/" className={buttonStyles()}>
          Go home
        </Link>
        <Link to="/check-in" className={buttonStyles({ variant: 'outline' })}>
          Start a check-in
        </Link>
        <Link to="/departments" className={buttonStyles({ variant: 'ghost' })}>
          Departments
        </Link>
      </div>
    </div>
  );
}
