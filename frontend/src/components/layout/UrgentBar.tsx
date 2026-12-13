import { LifeBuoy } from 'lucide-react';
import { Link } from 'react-router-dom';

export function UrgentBar() {
  return (
    <div className="border-b border-clay/20 bg-clay-soft">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-2 px-4 py-2 text-[13px] text-clay sm:px-6">
        <p className="flex items-center gap-2">
          <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          <span>In immediate danger? Do not wait for an appointment.</span>
        </p>
        <Link to="/urgent" className="font-semibold underline underline-offset-2 hover:text-[#7c2c1f]">
          Get urgent help
        </Link>
      </div>
    </div>
  );
}
