'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { useCloudExport } from '@/hooks/useCloudExport';
import { Expense, ExpenseFilters as ExpenseFiltersType, ExpenseInput, ToastState } from '@/lib/types';
import { DEFAULT_FILTERS } from '@/lib/constants';
import { filterExpenses, monthlyTotals, sortExpenses, todayISO, totalsByCategory } from '@/lib/utils';
import { downloadCsv } from '@/lib/csv';

import Header from './Header';
import SummaryCards from './SummaryCards';
import ExpenseFiltersBar from './ExpenseFilters';
import ExpenseList from './ExpenseList';
import Modal from './Modal';
import ExpenseForm from './ExpenseForm';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import CategoryPieChart from './charts/CategoryPieChart';
import MonthlyTrendChart from './charts/MonthlyTrendChart';
import ExportCenter from './cloud/ExportCenter';
import { WalletIcon } from './Icons';

const TREND_MONTHS = 6;

export default function Dashboard() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense, loadSampleData } = useExpenses();
  const cloud = useCloudExport(expenses);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ExpenseFiltersType>(DEFAULT_FILTERS);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: ToastState['type'] = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const filteredExpenses = useMemo(
    () => sortExpenses(filterExpenses(expenses, filters), filters.sortBy),
    [expenses, filters]
  );

  const categoryTotals = useMemo(() => totalsByCategory(expenses), [expenses]);
  const trend = useMemo(() => monthlyTotals(expenses, TREND_MONTHS), [expenses]);

  const openAddForm = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const openEditForm = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const closeForm = () => setIsFormOpen(false);

  const handleFormSubmit = (input: ExpenseInput) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, input);
      showToast('Expense updated successfully.');
    } else {
      addExpense(input);
      showToast('Expense added successfully.');
    }
    setIsFormOpen(false);
  };

  const requestDelete = (id: string) => setDeleteTargetId(id);
  const cancelDelete = () => setDeleteTargetId(null);
  const confirmDelete = () => {
    if (deleteTargetId) {
      deleteExpense(deleteTargetId);
      showToast('Expense deleted.');
    }
    setDeleteTargetId(null);
  };

  const handleFiltersChange = (patch: Partial<ExpenseFiltersType>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  const handleExport = () => {
    downloadCsv(filteredExpenses, `expenses-${todayISO()}.csv`);
    showToast('CSV export downloaded.');
  };

  const handleLoadSample = () => {
    loadSampleData();
    showToast('Sample data loaded.');
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-slate-400">
        <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
          <WalletIcon className="h-6 w-6" />
        </div>
        <p className="text-sm">Loading your expenses...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header onAdd={openAddForm} onOpenExport={cloud.open} connectedServiceCount={cloud.connectedCount} />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <SummaryCards expenses={expenses} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Spending by Category</h2>
            <CategoryPieChart data={categoryTotals} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">Monthly Trend (Last {TREND_MONTHS} Months)</h2>
            <MonthlyTrendChart data={trend} />
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">All Expenses</h2>
          <ExpenseFiltersBar
            filters={filters}
            onChange={handleFiltersChange}
            onClear={clearFilters}
            onExport={handleExport}
            resultCount={filteredExpenses.length}
            totalCount={expenses.length}
          />
          <ExpenseList
            expenses={filteredExpenses}
            hasAnyExpenses={expenses.length > 0}
            onEdit={openEditForm}
            onDelete={requestDelete}
            onAddExpense={openAddForm}
            onLoadSample={handleLoadSample}
            onClearFilters={clearFilters}
          />
        </section>
      </main>

      <Modal isOpen={isFormOpen} onClose={closeForm} title={editingExpense ? 'Edit Expense' : 'Add Expense'}>
        <ExpenseForm initialExpense={editingExpense} onSubmit={handleFormSubmit} onCancel={closeForm} />
      </Modal>

      <ConfirmDialog
        isOpen={deleteTargetId !== null}
        title="Delete expense?"
        message="This action cannot be undone. The expense will be permanently removed."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      <ExportCenter
        cloud={cloud}
        totalExpenseCount={expenses.length}
        onNotify={(message, type) => showToast(message, type)}
      />

      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
