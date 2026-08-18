import { Expense } from './types';

function escapeCsvField(field: string): string {
  return `"${field.replace(/"/g, '""')}"`;
}

export function buildCsv(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    escapeCsvField(e.description),
    e.amount.toFixed(2),
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function downloadCsv(expenses: Expense[], filename: string): void {
  const csv = buildCsv(expenses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
