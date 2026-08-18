'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface MonthlyTrendChartProps {
  data: { key: string; label: string; total: number }[];
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="#94a3b8" />
        <YAxis
          tickFormatter={(v: number) => `$${v}`}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          width={50}
          stroke="#94a3b8"
        />
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), 'Total']}
          cursor={{ fill: '#f1f5f9' }}
          contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
        />
        <Bar dataKey="total" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}
