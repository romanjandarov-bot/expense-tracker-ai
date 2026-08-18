'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Category } from '@/lib/types';
import { CATEGORY_STYLES } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { InboxIcon } from '../Icons';

interface CategoryPieChartProps {
  data: { category: Category; total: number }[];
}

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[260px] flex-col items-center justify-center gap-2 text-slate-400">
        <InboxIcon className="h-8 w-8" />
        <p className="text-sm">No spending data yet</p>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="category"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((entry) => (
              <Cell key={entry.category} fill={CATEGORY_STYLES[entry.category].chart} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => [formatCurrency(value), name]}
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {data.map((entry) => (
          <li key={entry.category} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <span
                className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                style={{ backgroundColor: CATEGORY_STYLES[entry.category].chart }}
              />
              {entry.category}
            </span>
            <span className="font-medium text-slate-900">
              {formatCurrency(entry.total)}
              <span className="ml-1 text-xs font-normal text-slate-400">
                ({total > 0 ? Math.round((entry.total / total) * 100) : 0}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
