'use client';

import { Category, ExpenseFilters as ExpenseFiltersType } from '@/lib/types';
import { CATEGORIES, CATEGORY_STYLES, SORT_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { SearchIcon, DownloadIcon, XIcon, ChevronDownIcon } from './Icons';

interface ExpenseFiltersProps {
  filters: ExpenseFiltersType;
  onChange: (patch: Partial<ExpenseFiltersType>) => void;
  onClear: () => void;
  onExport: () => void;
  resultCount: number;
  totalCount: number;
}

export default function ExpenseFiltersBar({
  filters,
  onChange,
  onClear,
  onExport,
  resultCount,
  totalCount,
}: ExpenseFiltersProps) {
  const toggleCategory = (category: Category) => {
    const isActive = filters.categories.includes(category);
    onChange({
      categories: isActive
        ? filters.categories.filter((c) => c !== category)
        : [...filters.categories, category],
    });
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.categories.length > 0 ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-xs">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search descriptions..."
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor="dateFrom" className="text-xs font-medium text-slate-500">
              From
            </label>
            <input
              id="dateFrom"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onChange({ dateFrom: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="dateTo" className="text-xs font-medium text-slate-500">
              To
            </label>
            <input
              id="dateTo"
              type="date"
              value={filters.dateTo}
              onChange={(e) => onChange({ dateTo: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>

          <div className="relative">
            <select
              value={filters.sortBy}
              onChange={(e) => onChange({ sortBy: e.target.value as ExpenseFiltersType['sortBy'] })}
              className="appearance-none rounded-lg border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          <button
            onClick={onExport}
            disabled={resultCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <DownloadIcon className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const isActive = filters.categories.includes(category);
          const style = CATEGORY_STYLES[category];
          return (
            <button
              key={category}
              onClick={() => toggleCategory(category)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition-colors',
                isActive ? style.badge : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', isActive ? style.dot : 'bg-slate-300')} />
              {category}
            </button>
          );
        })}

        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            <XIcon className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Showing {resultCount} of {totalCount} expense{totalCount === 1 ? '' : 's'}
      </p>
    </div>
  );
}
