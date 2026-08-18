export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface Expense {
  id: string;
  date: string; // ISO date string, YYYY-MM-DD
  amount: number;
  category: Category;
  description: string;
  createdAt: string; // ISO timestamp
}

export interface ExpenseInput {
  date: string;
  amount: number;
  category: Category;
  description: string;
}

export interface ExpenseFormValues {
  date: string;
  amount: string;
  category: Category | '';
  description: string;
}

export type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export interface ExpenseFilters {
  search: string;
  categories: Category[];
  dateFrom: string;
  dateTo: string;
  sortBy: SortOption;
}

export interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}
