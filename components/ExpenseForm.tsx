'use client';

import { useState } from 'react';
import { Category, Expense, ExpenseFormValues, ExpenseInput } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import { todayISO, cn } from '@/lib/utils';
import { validateExpenseForm, hasErrors, ExpenseFormErrors } from '@/lib/validation';
import { ChevronDownIcon } from './Icons';

interface ExpenseFormProps {
  initialExpense?: Expense | null;
  onSubmit: (input: ExpenseInput) => void;
  onCancel: () => void;
}

function toFormValues(expense?: Expense | null): ExpenseFormValues {
  if (!expense) {
    return { date: todayISO(), amount: '', category: '', description: '' };
  }
  return {
    date: expense.date,
    amount: String(expense.amount),
    category: expense.category,
    description: expense.description,
  };
}

const inputClass =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/40';

export default function ExpenseForm({ initialExpense, onSubmit, onCancel }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() => toFormValues(initialExpense));
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleChange = (field: keyof ExpenseFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field: keyof ExpenseFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateExpenseForm({ ...values }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateExpenseForm(values);
    setErrors(validationErrors);
    setTouched({ date: true, amount: true, category: true, description: true });
    if (hasErrors(validationErrors)) return;

    onSubmit({
      date: values.date,
      amount: parseFloat(values.amount),
      category: values.category as Category,
      description: values.description.trim(),
    });
  };

  const showError = (field: keyof ExpenseFormValues) => touched[field] && errors[field];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-slate-700">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={values.date}
            max={todayISO()}
            onChange={(e) => handleChange('date', e.target.value)}
            onBlur={() => handleBlur('date')}
            className={cn(inputClass, showError('date') ? 'border-red-400' : 'border-slate-300')}
          />
          {showError('date') && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-slate-700">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              $
            </span>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              onBlur={() => handleBlur('amount')}
              className={cn(inputClass, 'pl-6', showError('amount') ? 'border-red-400' : 'border-slate-300')}
            />
          </div>
          {showError('amount') && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-slate-700">
          Category
        </label>
        <div className="relative">
          <select
            id="category"
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            onBlur={() => handleBlur('category')}
            className={cn(
              inputClass,
              'appearance-none pr-9',
              showError('category') ? 'border-red-400' : 'border-slate-300'
            )}
          >
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
        {showError('category') && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="What was this expense for?"
          value={values.description}
          onChange={(e) => handleChange('description', e.target.value)}
          onBlur={() => handleBlur('description')}
          className={cn(inputClass, 'resize-none', showError('description') ? 'border-red-400' : 'border-slate-300')}
        />
        <div className="mt-1 flex items-center justify-between">
          {showError('description') ? (
            <p className="text-xs text-red-600">{errors.description}</p>
          ) : (
            <span />
          )}
          <p className="text-xs text-slate-400">{values.description.length}/200</p>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          {initialExpense ? 'Save Changes' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
