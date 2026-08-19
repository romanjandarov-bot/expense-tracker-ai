import { Expense } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';

export type TemplateId = 'allExpenses' | 'taxReport' | 'monthlySummary' | 'categoryAnalysis';

export interface ReportTable {
  title: string;
  subtitle: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface ExportTemplate {
  id: TemplateId;
  name: string;
  description: string;
  build: (expenses: Expense[]) => ReportTable;
}

function pct(part: number, total: number): string {
  return total > 0 ? `${((part / total) * 100).toFixed(1)}%` : '0%';
}

function allExpensesReport(expenses: Expense[]): ReportTable {
  return {
    title: 'All Expenses',
    subtitle: `${expenses.length} transaction${expenses.length === 1 ? '' : 's'}, unformatted`,
    columns: ['Date', 'Category', 'Amount', 'Description'],
    rows: expenses.map((e) => [e.date, e.category, e.amount.toFixed(2), e.description]),
  };
}

function taxReport(expenses: Expense[]): ReportTable {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const byCategory = new Map<string, { total: number; count: number }>();
  for (const e of expenses) {
    const entry = byCategory.get(e.category) ?? { total: 0, count: 0 };
    entry.total += e.amount;
    entry.count += 1;
    byCategory.set(e.category, entry);
  }
  const rows = Array.from(byCategory.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .map(([category, stats]) => [category, stats.count, stats.total.toFixed(2), pct(stats.total, total)]);
  rows.push(['Total', expenses.length, total.toFixed(2), '100%']);

  return {
    title: 'Tax Report',
    subtitle: `Category totals for ${expenses.length} transaction${expenses.length === 1 ? '' : 's'}`,
    columns: ['Category', 'Transactions', 'Total Amount', '% of Total'],
    rows,
  };
}

function monthlySummary(expenses: Expense[]): ReportTable {
  const months = Array.from(new Set(expenses.map((e) => e.date.slice(0, 7)))).sort();
  const rows = months.map((month) => {
    const monthExpenses = expenses.filter((e) => e.date.slice(0, 7) === month);
    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const label = new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    return [label, monthExpenses.length, total.toFixed(2)];
  });

  return {
    title: 'Monthly Summary',
    subtitle: `${months.length} month${months.length === 1 ? '' : 's'} of activity`,
    columns: ['Month', 'Transactions', 'Total Spent'],
    rows,
  };
}

function categoryAnalysis(expenses: Expense[]): ReportTable {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const rows = CATEGORIES.map((category) => {
    const categoryExpenses = expenses.filter((e) => e.category === category);
    if (categoryExpenses.length === 0) return null;
    const catTotal = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
    const avg = catTotal / categoryExpenses.length;
    const highest = Math.max(...categoryExpenses.map((e) => e.amount));
    return [
      category,
      catTotal.toFixed(2),
      categoryExpenses.length,
      avg.toFixed(2),
      highest.toFixed(2),
      pct(catTotal, total),
    ];
  })
    .filter((row): row is (string | number)[] => row !== null)
    .sort((a, b) => Number(b[1]) - Number(a[1]));

  return {
    title: 'Category Analysis',
    subtitle: `Spending breakdown across ${rows.length} categor${rows.length === 1 ? 'y' : 'ies'}`,
    columns: ['Category', 'Total', 'Transactions', 'Avg / Transaction', 'Highest', '% of Spending'],
    rows,
  };
}

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'allExpenses',
    name: 'All Expenses',
    description: 'The full transaction list, unformatted',
    build: allExpensesReport,
  },
  {
    id: 'taxReport',
    name: 'Tax Report',
    description: 'Category totals, ready for your accountant',
    build: taxReport,
  },
  {
    id: 'monthlySummary',
    name: 'Monthly Summary',
    description: 'Spending totals grouped by month',
    build: monthlySummary,
  },
  {
    id: 'categoryAnalysis',
    name: 'Category Analysis',
    description: 'A deep dive into where your money goes',
    build: categoryAnalysis,
  },
];

export function getTemplate(id: TemplateId): ExportTemplate {
  return EXPORT_TEMPLATES.find((t) => t.id === id) ?? EXPORT_TEMPLATES[0];
}
