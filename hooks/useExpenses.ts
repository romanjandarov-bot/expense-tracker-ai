'use client';

import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Expense, ExpenseInput } from '@/lib/types';
import { STORAGE_KEY } from '@/lib/constants';
import { generateSampleExpenses } from '@/lib/sampleData';

export function useExpenses() {
  const [expenses, setExpenses, isLoaded] = useLocalStorage<Expense[]>(STORAGE_KEY, []);

  const addExpense = useCallback(
    (input: ExpenseInput) => {
      const expense: Expense = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [expense, ...prev]);
      return expense;
    },
    [setExpenses]
  );

  const updateExpense = useCallback(
    (id: string, input: ExpenseInput) => {
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...input } : e)));
    },
    [setExpenses]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    },
    [setExpenses]
  );

  const loadSampleData = useCallback(() => {
    setExpenses(generateSampleExpenses());
  }, [setExpenses]);

  return {
    expenses,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    loadSampleData,
  };
}
