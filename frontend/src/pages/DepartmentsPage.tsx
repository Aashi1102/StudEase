import { ArrowRight, Loader2, RefreshCw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/layout/PageShell';
import { Badge } from '../components/ui/badge';
import { Input, Label, Select } from '../components/ui/field';
import { useDepartments } from '../hooks/useDepartments';

export default function DepartmentsPage() {
  const { departments, notice, loading, error, reload } = useDepartments();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    departments.forEach((department) => seen.set(department.category, department.categoryLabel));
    return Array.from(seen.entries());
  }, [departments]);

  const filtered = departments.filter((department) => {
    const matchesCategory = category === 'ALL' || department.category === category;
    const text = `${department.name} ${department.description} ${department.categoryLabel}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  });

  return (
    <div>
      <PageIntro
        eyebrow="Department catalogue"
        title="All twelve support departments"
        description="One catalogue instead of twelve websites. Each entry shows the same practical facts, including a clear note when the university has not verified the details."
      />

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-[1fr_260px]">
          <div>
            <Label htmlFor="department-search">Search</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
                aria-hidden="true"
              />
              <Input
                id="department-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or concern"
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="department-category">Concern area</Label>
            <Select
              id="department-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="ALL">All areas</option>
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink-600" role="status">
            {loading ? 'Loading…' : `${filtered.length} of ${departments.length} departments`}
          </p>
          <p className="max-w-xl text-xs leading-relaxed text-ink-400">{notice}</p>
        </div>

        {error ? (
          <div className="mt-4 rounded border border-clay/30 bg-clay-soft p-4 text-sm text-clay">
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
          <p className="mt-6 flex items-center gap-2 text-sm text-ink-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading catalogue…
          </p>
        ) : null}

        {!loading && !error && filtered.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-line p-8 text-center">
            <p className="font-medium">No department matches that search.</p>
            <p className="mt-1 text-sm text-ink-600">Try a broader word, such as “fees” or “sleep”.</p>
          </div>
        ) : null}

        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {filtered.map((department) => (
            <li key={department.id} className="rounded-lg border border-line bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg leading-snug">{department.name}</h2>
                  <p className="mt-0.5 text-xs text-ink-400">{department.categoryLabel}</p>
                </div>
                <Badge tone={department.verificationStatus === 'VERIFIED' ? 'accent' : 'caution'}>
                  {department.verificationStatus === 'VERIFIED' ? 'Verified' : 'Demonstration'}
                </Badge>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">{department.description}</p>
              <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-ink-400">Waiting time</dt>
                  <dd className="mt-0.5 text-ink-600">{department.waitingTime}</dd>
                </div>
                <div>
                  <dt className="text-ink-400">Cost</dt>
                  <dd className="mt-0.5 text-ink-600">{department.cost}</dd>
                </div>
              </dl>
              <Link
                to={`/departments/${department.id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                Full details <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
