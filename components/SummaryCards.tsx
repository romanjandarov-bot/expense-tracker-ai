'use client';

import { useMemo } from 'react';
import { Expense } from '@/lib/types';
import { formatCurrency, isCurrentMonth, sumAmount, totalsByCategory } from '@/lib/utils';
import { WalletIcon, CalendarIcon, ListIcon, TagIcon } from './Icons';
import { cn } from '@/lib/utils';

interface SummaryCardsProps {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: SummaryCardsProps) {
  const stats = useMemo(() => {
    const total = sumAmount(expenses);
    const monthTotal = sumAmount(expenses.filter((e) => isCurrentMonth(e.date)));
    const byCategory = totalsByCategory(expenses);
    const topCategory = byCategory[0] ?? null;
    return {
      total,
      monthTotal,
      count: expenses.length,
      topCategory,
    };
  }, [expenses]);

  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(stats.total),
      icon: WalletIcon,
      iconBg: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'This Month',
      value: formatCurrency(stats.monthTotal),
      icon: CalendarIcon,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Transactions',
      value: String(stats.count),
      icon: ListIcon,
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Top Category',
      value: stats.topCategory ? stats.topCategory.category : 'None yet',
      subvalue: stats.topCategory ? formatCurrency(stats.topCategory.total) : undefined,
      icon: TagIcon,
      iconBg: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
        >
          <div className="flex items-center gap-3">
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', card.iconBg)}>
              <card.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="text-xl font-semibold text-slate-900">{card.value}</p>
            </div>
          </div>
          {card.subvalue && <p className="mt-2 text-xs text-slate-400">{card.subvalue} spent</p>}
        </div>
      ))}
    </div>
  );
}
