// Hearthside Budget — formatting helpers shared by every view.

const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

// cents -> "$1,234.56"
export function money(cents) {
  return moneyFmt.format((cents ?? 0) / 100);
}

// cents -> "+$240.00" / "-$86.40" for transaction lists
export function signedMoney(cents, type) {
  const sign = type === 'in' ? '+' : '-';
  return sign + money(Math.abs(cents)).slice(0);
}

// '2026-11' -> 'November 2026'
export function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// '2026-11' -> 'Nov'
export function monthShort(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

// '2026-11-05' -> 'Nov 5'
export function dayLabel(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function monthOf(isoDate) {
  return isoDate.slice(0, 7);
}

export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// Escape user-entered text before it goes into HTML.
export function esc(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
