import { ReportTable } from './templates';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export const EXPORT_FORMATS: { value: ExportFormat; label: string; extension: string }[] = [
  { value: 'csv', label: 'CSV', extension: 'csv' },
  { value: 'json', label: 'JSON', extension: 'json' },
  { value: 'pdf', label: 'PDF', extension: 'pdf' },
];

function escapeCsvField(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function reportToCsv(report: ReportTable): string {
  const header = report.columns.join(',');
  const lines = report.rows.map((row) => row.map((cell) => escapeCsvField(String(cell))).join(','));
  return [header, ...lines].join('\r\n');
}

export function reportToJson(report: ReportTable): string {
  const records = report.rows.map((row) =>
    Object.fromEntries(report.columns.map((col, i) => [col, row[i]]))
  );
  return JSON.stringify(
    {
      title: report.title,
      subtitle: report.subtitle,
      generatedAt: new Date().toISOString(),
      records,
    },
    null,
    2
  );
}

export async function reportToPdfBlob(report: ReportTable): Promise<Blob> {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text(report.title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(report.subtitle, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [report.columns],
    body: report.rows.map((row) => row.map(String)),
    styles: { fontSize: 9, cellPadding: 3, textColor: [30, 41, 59] },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  return doc.output('blob');
}

export async function buildExportBlob(report: ReportTable, format: ExportFormat): Promise<Blob> {
  if (format === 'csv') return new Blob([reportToCsv(report)], { type: 'text/csv;charset=utf-8;' });
  if (format === 'json') return new Blob([reportToJson(report)], { type: 'application/json;charset=utf-8;' });
  return reportToPdfBlob(report);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
