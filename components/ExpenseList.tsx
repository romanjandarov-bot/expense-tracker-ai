'use client';

import { Expense } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import CategoryBadge from './CategoryBadge';
import { PencilIcon, TrashIcon, InboxIcon, PlusIcon, SparklesIcon, XIcon } from './Icons';

interface ExpenseListProps {
  expenses: Expense[];
  hasAnyExpenses: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onAddExpense: () => void;
  onLoadSample: () => void;
  onClearFilters: () => void;
}

export default function ExpenseList({
  expenses,
  hasAnyExpenses,
  onEdit,
  onDelete,
  onAddExpense,
  onLoadSample,
  onClearFilters,
}: ExpenseListProps) {
  if (!hasAnyExpenses) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <InboxIcon className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No expenses yet</h3>
        <p className="max-w-sm text-sm text-slate-500">
          Start tracking your spending by adding your first expense, or load sample data to explore
          the app.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onAddExpense}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add Expense
          </button>
          <button
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <SparklesIcon className="h-4 w-4" />
            Load Sample Data
          </button>
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <InboxIcon className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No matching expenses</h3>
        <p className="max-w-sm text-sm text-slate-500">
          Try adjusting your search or filters to find what you&apos;re looking for.
        </p>
        <button
          onClick={onClearFilters}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <XIcon className="h-4 w-4" />
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <ul className="divide-y divide-slate-100">
        {expenses.map((expense) => (
          <li
            key={expense.id}
            className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-24 flex-shrink-0 text-xs font-medium text-slate-500 sm:w-28 sm:text-sm">
                {formatDate(expense.date)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{expense.description}</p>
                <div className="mt-1 sm:hidden">
                  <CategoryBadge category={expense.category} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="hidden sm:block">
                <CategoryBadge category={expense.category} />
              </div>
              <span className="text-sm font-semibold text-slate-900">{formatCurrency(expense.amount)}</span>
              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:opacity-100">
                <button
                  onClick={() => onEdit(expense)}
                  aria-label={`Edit ${expense.description}`}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDelete(expense.id)}
                  aria-label={`Delete ${expense.description}`}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
