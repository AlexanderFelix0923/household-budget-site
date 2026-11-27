// Hearthside Budget — the transactions view: filter, add, edit, delete, export.

import { ACCOUNTS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { money, dayLabel, monthLabel, esc } from './format.js';
import { state } from './store.js';

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function filterTransactions({ month, query, category, type }) {
  const q = (query ?? '').trim().toLowerCase();
  return state.transactions
    .filter((t) => (month === 'all' ? true : t.date.slice(0, 7) === month))
    .filter((t) => (category === 'all' ? true : t.category === category))
    .filter((t) => (type === 'all' ? true : t.type === type))
    .filter(
      (t) =>
        !q ||
        t.payee.toLowerCase().includes(q) ||
        (t.note ?? '').toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
    )
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function txForm(editing) {
  const t = editing ?? { date: '', type: 'out', category: 'Groceries', payee: '', amount: '', account: 'Card', note: '' };
  const amountValue = editing ? (editing.amount / 100).toFixed(2) : '';
  return `
  <form data-form="tx" class="tx-form" ${editing ? `data-editing="${editing.id}"` : ''}>
    <h3>${editing ? 'Edit transaction' : 'Add a transaction'}</h3>
    <div class="form-grid">
      <label>Date <input type="date" name="date" value="${esc(t.date)}" required></label>
      <label>Type
        <select name="type">
          <option value="out" ${t.type === 'out' ? 'selected' : ''}>Money out</option>
          <option value="in" ${t.type === 'in' ? 'selected' : ''}>Money in</option>
        </select>
      </label>
      <label>Category
        <select name="category">${ALL_CATEGORIES.map((c) => `<option ${c === t.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      </label>
      <label>Payee <input type="text" name="payee" value="${esc(t.payee)}" maxlength="60" placeholder="e.g. FreshMart" required></label>
      <label>Amount $ <input type="number" name="amount" value="${amountValue}" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Account
        <select name="account">${ACCOUNTS.map((a) => `<option ${a === t.account ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
      </label>
      <label class="wide">Note <input type="text" name="note" value="${esc(t.note ?? '')}" maxlength="80" placeholder="Optional"></label>
    </div>
    <div class="form-actions">
      <button type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button type="button" class="ghost" data-action="cancel-edit">Cancel</button>' : ''}
    </div>
  </form>`;
}

export function transactionsView(month, filters, editingId) {
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
  const list = filterTransactions(filters);
  const inSum = list.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);
  const outSum = list.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0);
  const months = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
  return `
  <h2 class="page-title">Transactions</h2>
  <p class="lede">Every dollar in and out. Changes are saved in this browser, and the overview, budgets and report read from the same list.</p>
  <section class="panel">
    ${txForm(editing)}
  </section>
  <section class="panel">
    <form data-form="filters" class="filter-bar">
      <label>Month
        <select name="month">
          <option value="all" ${filters.month === 'all' ? 'selected' : ''}>All months</option>
          ${months.map((m) => `<option value="${m}" ${filters.month === m ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}
        </select>
      </label>
      <label>Category
        <select name="category">
          <option value="all" ${filters.category === 'all' ? 'selected' : ''}>All categories</option>
          ${ALL_CATEGORIES.map((c) => `<option ${filters.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </label>
      <label>Type
        <select name="type">
          <option value="all" ${filters.type === 'all' ? 'selected' : ''}>In and out</option>
          <option value="out" ${filters.type === 'out' ? 'selected' : ''}>Money out</option>
          <option value="in" ${filters.type === 'in' ? 'selected' : ''}>Money in</option>
        </select>
      </label>
      <label class="grow">Search <input type="search" name="query" value="${esc(filters.query)}" placeholder="Payee, note, category"></label>
      <button type="submit">Apply</button>
      <button type="button" class="ghost" data-action="export-csv">Export CSV</button>
    </form>
    <p class="muted">${list.length} transactions · in ${money(inSum)} · out ${money(outSum)}</p>
    <ul class="tx-list full">
      ${list
        .map(
          (t) => `
      <li>
        <span class="tx-date">${dayLabel(t.date)}</span>
        <span class="tx-payee">${esc(t.payee)}<small>${esc(t.category)} · ${esc(t.account)}${t.note ? ` · ${esc(t.note)}` : ''}</small></span>
        <span class="tx-amt ${t.type}">${t.type === 'in' ? '+' : '-'}${money(t.amount)}</span>
        <span class="tx-actions">
          <button type="button" class="ghost small" data-action="edit-tx" data-id="${t.id}">Edit</button>
          <button type="button" class="ghost small danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
        </span>
      </li>`,
        )
        .join('') || '<li class="muted">No transactions match these filters yet.</li>'}
    </ul>
  </section>
  <p class="muted">Showing ${filters.month === 'all' ? 'all months' : monthLabel(filters.month)}.</p>`;
}

// Build the CSV text for the currently filtered list (used by the export button).
export function transactionsCsv(filters) {
  const rows = filterTransactions(filters);
  const cell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = [
    ['date', 'type', 'category', 'payee', 'amount', 'account', 'note'].join(','),
    ...rows.map((t) =>
      [t.date, t.type === 'in' ? 'income' : 'expense', t.category, t.payee, (t.amount / 100).toFixed(2), t.account, t.note ?? '']
        .map(cell)
        .join(','),
    ),
  ];
  return lines.join('\n');
}
