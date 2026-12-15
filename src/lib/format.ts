export const num = (n: number, digits = 0) => n.toLocaleString('en-IN', { maximumFractionDigits: digits });
export const plural = (n: number, one: string, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
export const day = (iso: string | null) =>
  !iso ? 'No date' : new Date(iso.length === 10 ? iso + 'T00:00' : iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const dayTime = (iso: string | null) =>
  !iso ? 'No date' : new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
/** Today in the person's own time zone, as yyyy-mm-dd. */
export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.');

export function downloadCsv(name: string, rows: object[]) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]).filter((c) => c !== 'id');
  const cell = (v: unknown) => {
    let s = String(v ?? '');
    // Visitors type this text, so stop a spreadsheet from running it as a formula.
    if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d\s()-]+$/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell((r as Record<string, unknown>)[c])).join(','))].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `renewea-${name}-${localDate()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
