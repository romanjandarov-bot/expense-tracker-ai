import { Category, Expense } from './types';

interface SampleSeed {
  daysAgo: number;
  amount: number;
  category: Category;
  description: string;
}

const SEEDS: SampleSeed[] = [
  { daysAgo: 0, amount: 12.5, category: 'Food', description: 'Coffee and bagel' },
  { daysAgo: 1, amount: 45.2, category: 'Transportation', description: 'Gas station fill-up' },
  { daysAgo: 2, amount: 89.99, category: 'Shopping', description: 'New running shoes' },
  { daysAgo: 3, amount: 15.0, category: 'Entertainment', description: 'Movie ticket' },
  { daysAgo: 5, amount: 120.0, category: 'Bills', description: 'Internet bill' },
  { daysAgo: 6, amount: 32.4, category: 'Food', description: 'Grocery run' },
  { daysAgo: 8, amount: 9.75, category: 'Transportation', description: 'Bus pass top-up' },
  { daysAgo: 10, amount: 60.0, category: 'Entertainment', description: 'Concert tickets' },
  { daysAgo: 14, amount: 22.3, category: 'Food', description: 'Dinner with friends' },
  { daysAgo: 18, amount: 200.0, category: 'Bills', description: 'Electricity bill' },
  { daysAgo: 22, amount: 55.6, category: 'Shopping', description: 'New headphones' },
  { daysAgo: 27, amount: 18.0, category: 'Other', description: 'Donation' },
  { daysAgo: 33, amount: 40.0, category: 'Food', description: 'Weekly groceries' },
  { daysAgo: 40, amount: 75.0, category: 'Transportation', description: 'Car maintenance' },
  { daysAgo: 48, amount: 130.0, category: 'Bills', description: 'Phone bill' },
  { daysAgo: 55, amount: 27.5, category: 'Entertainment', description: 'Streaming subscription' },
  { daysAgo: 63, amount: 95.0, category: 'Shopping', description: 'Winter jacket' },
  { daysAgo: 70, amount: 14.2, category: 'Food', description: 'Takeout lunch' },
];

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateSampleExpenses(): Expense[] {
  const now = new Date();
  return SEEDS.map((seed) => {
    const date = new Date(now);
    date.setDate(date.getDate() - seed.daysAgo);
    return {
      id: crypto.randomUUID(),
      date: toISO(date),
      amount: seed.amount,
      category: seed.category,
      description: seed.description,
      createdAt: new Date().toISOString(),
    };
  });
}
