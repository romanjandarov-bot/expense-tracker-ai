import { CATEGORIES } from './constants';
import { Category, ExpenseFormValues } from './types';
import { todayISO } from './utils';

export interface ExpenseFormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function validateExpenseForm(values: ExpenseFormValues): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};

  if (!values.date) {
    errors.date = 'Date is required.';
  } else if (values.date > todayISO()) {
    errors.date = 'Date cannot be in the future.';
  }

  const trimmedAmount = values.amount.trim();
  if (!trimmedAmount) {
    errors.amount = 'Amount is required.';
  } else if (!AMOUNT_PATTERN.test(trimmedAmount)) {
    errors.amount = 'Enter a valid amount (up to 2 decimal places).';
  } else if (parseFloat(trimmedAmount) <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  } else if (parseFloat(trimmedAmount) > 1_000_000) {
    errors.amount = 'Amount seems too large.';
  }

  if (!values.category) {
    errors.category = 'Category is required.';
  } else if (!CATEGORIES.includes(values.category as Category)) {
    errors.category = 'Select a valid category.';
  }

  const trimmedDescription = values.description.trim();
  if (!trimmedDescription) {
    errors.description = 'Description is required.';
  } else if (trimmedDescription.length < 2) {
    errors.description = 'Description must be at least 2 characters.';
  } else if (trimmedDescription.length > 200) {
    errors.description = 'Description must be under 200 characters.';
  }

  return errors;
}

export function hasErrors(errors: ExpenseFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
