# Expense Tracker

A modern, professional personal expense tracking application built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Recharts. Data is persisted locally in the browser via `localStorage`.

## Features

- Add, edit, and delete expenses (date, amount, category, description)
- Client-side form validation with inline error messages
- Dashboard summary cards: total spending, this month's spending, transaction count, top category
- Charts: spending-by-category donut chart and a 6-month spending trend bar chart
- Search by description, filter by category and date range, sort by date or amount
- CSV export of the currently filtered/sorted expenses
- Toast notifications, loading state, and empty states (including a "Load Sample Data" option)
- Fully responsive layout (mobile, tablet, desktop)

## Requirements

- Node.js 18.18 or later
- npm 9+

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Other Scripts

```bash
npm run build   # production build
npm run start   # run the production build (after npm run build)
npm run lint    # run ESLint
```

## How to Test the Features

1. **Empty state** — On first load with no data, you'll see an empty state. Click **Load Sample Data** to populate ~18 sample expenses across the last couple of months, or click **Add Expense** to start fresh.
2. **Add an expense** — Click **Add Expense** (top right). Try submitting the empty form to see validation errors; then fill in a date, amount, category, and description and submit. A success toast appears and the new entry shows at the top of the list.
3. **Edit an expense** — Click the pencil icon on any row, change a field, and save. Summary cards and charts update immediately.
4. **Delete an expense** — Click the trash icon; a confirmation dialog appears before the item is permanently removed.
5. **Search & filter** — Use the search box to filter by description, toggle category chips, or set a date range. The "Showing X of Y" counter and "Clear filters" link reflect the active filters.
6. **Sort** — Use the sort dropdown to switch between newest/oldest and highest/lowest amount.
7. **Export CSV** — Click **Export CSV** to download the currently filtered/sorted list as a `.csv` file (opens cleanly in Excel/Google Sheets).
8. **Persistence** — Refresh the page; your data is reloaded from `localStorage` (nothing is lost). Data is scoped to your browser on this machine only — clearing browser storage will remove it.
9. **Responsive design** — Resize the browser window or open dev tools' device toolbar to confirm the layout adapts down to mobile widths.

## Project Structure

```
app/                  Next.js App Router entry (layout, page, global styles)
components/           UI components (Dashboard, forms, list, filters, charts, modals)
hooks/                useLocalStorage and useExpenses (data layer)
lib/                  Types, constants, utils, validation, CSV export, sample data
```

## Notes

- This is a client-only demo: expenses are stored in the browser's `localStorage` under the key `expense-tracker:expenses:v1`. There is no backend/database — data does not sync across devices or browsers.
- Built on Next.js 14.2.35 (latest patch release of the 14.x line) to satisfy the Next.js 14 requirement while picking up available security fixes; some advisories affecting server-side/self-hosted deployments are only resolved in Next.js 15/16 and don't apply to local `npm run dev` usage.
