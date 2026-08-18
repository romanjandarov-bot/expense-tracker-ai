import { Category, SortOption } from './types';

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_STYLES: Record<
  Category,
  { badge: string; dot: string; chart: string; solid: string }
> = {
  Food: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
    chart: '#f59e0b',
    solid: 'bg-amber-500',
  },
  Transportation: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dot: 'bg-blue-500',
    chart: '#3b82f6',
    solid: 'bg-blue-500',
  },
  Entertainment: {
    badge: 'bg-purple-50 text-purple-700 ring-purple-600/20',
    dot: 'bg-purple-500',
    chart: '#a855f7',
    solid: 'bg-purple-500',
  },
  Shopping: {
    badge: 'bg-pink-50 text-pink-700 ring-pink-600/20',
    dot: 'bg-pink-500',
    chart: '#ec4899',
    solid: 'bg-pink-500',
  },
  Bills: {
    badge: 'bg-red-50 text-red-700 ring-red-600/20',
    dot: 'bg-red-500',
    chart: '#ef4444',
    solid: 'bg-red-500',
  },
  Other: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-600/20',
    dot: 'bg-slate-500',
    chart: '#64748b',
    solid: 'bg-slate-500',
  },
};

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'date-desc', label: 'Newest first' },
  { value: 'date-asc', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Highest amount' },
  { value: 'amount-asc', label: 'Lowest amount' },
];

export const DEFAULT_FILTERS = {
  search: '',
  categories: [] as Category[],
  dateFrom: '',
  dateTo: '',
  sortBy: 'date-desc' as SortOption,
};

export const STORAGE_KEY = 'expense-tracker:expenses:v1';
