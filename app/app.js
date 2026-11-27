// Hearthside Budget — router and interaction wiring.
// Hash routes: #/ (overview), #/transactions, #/budgets, #/goals, #/bills, #/report.
// One delegated listener handles every button; forms are handled on submit.

import { HOUSEHOLD } from './data.js';
import { monthLabel, shiftMonth, todayISO } from './format.js';
import {
  state,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setBudget,
  addGoal,
  contributeToGoal,
  setBillPaid,
  resetState,
  monthsWithData,
} from './store.js';
import { overviewView, budgetsView, goalsView, billsView, reportView } from './views-main.js';
import { transactionsView, transactionsCsv } from './views-ledger.js';

const ui = {
  month: '2026-11',
  filters: { month: '2026-11', query: '', category: 'all', type: 'all' },
  editingId: null,
};

const latestMonth = () => {
  const months = monthsWithData();
  return months.length ? months[months.length - 1] : '2026-11';
};
ui.month = latestMonth();
ui.filters.month = ui.month;

const viewEl = document.getElementById('view');
const monthLabelEl = document.getElementById('month-label');

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ['transactions', 'budgets', 'goals', 'bills', 'report'].includes(hash) ? hash : 'overview';
}

function render() {
  const r = route();
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  monthLabelEl.textContent = monthLabel(ui.month);
  if (r === 'overview') viewEl.innerHTML = overviewView(ui.month);
  else if (r === 'budgets') viewEl.innerHTML = budgetsView(ui.month);
  else if (r === 'goals') viewEl.innerHTML = goalsView();
  else if (r === 'bills') viewEl.innerHTML = billsView(ui.month);
  else if (r === 'report') viewEl.innerHTML = reportView(ui.month, shiftMonth(ui.month, -1));
  else if (r === 'transactions') viewEl.innerHTML = transactionsView(ui.month, ui.filters, ui.editingId);
  window.scrollTo({ top: 0 });
}

function dollarsToCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const kind = form.dataset.form;

  if (kind === 'tx') {
    const amount = dollarsToCents(data.get('amount'));
    const payee = String(data.get('payee') ?? '').trim();
    const date = String(data.get('date') ?? '');
    if (!amount || !payee || !date) return;
    const tx = {
      date,
      type: String(data.get('type')),
      category: String(data.get('category')),
      payee,
      amount,
      account: String(data.get('account')),
      note: String(data.get('note') ?? '').trim(),
    };
    if (form.dataset.editing) updateTransaction(form.dataset.editing, tx);
    else addTransaction(tx);
    ui.editingId = null;
    ui.month = date.slice(0, 7);
    render();
  }

  if (kind === 'filters') {
    ui.filters = {
      month: String(data.get('month')),
      category: String(data.get('category')),
      type: String(data.get('type')),
      query: String(data.get('query') ?? ''),
    };
    render();
  }

  if (kind === 'limit') {
    const amount = dollarsToCents(data.get('limit'));
    if (amount !== null) setBudget(form.dataset.category, amount);
    render();
  }

  if (kind === 'contribute') {
    const amount = dollarsToCents(data.get('amount'));
    if (amount) contributeToGoal(form.dataset.goal, amount, String(data.get('note') ?? '').trim(), todayISO());
    render();
  }

  if (kind === 'goal') {
    const target = dollarsToCents(data.get('target'));
    const name = String(data.get('name') ?? '').trim();
    if (target && name) {
      addGoal({ name, target, saved: 0, note: String(data.get('note') ?? '').trim() });
    }
    render();
  }
});

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'prev-month') {
    ui.month = shiftMonth(ui.month, -1);
    render();
  }
  if (action === 'next-month') {
    ui.month = shiftMonth(ui.month, 1);
    render();
  }
  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === btn.dataset.bill);
    if (bill) {
      const paid = bill.paidMonths.includes(ui.month);
      setBillPaid(bill.id, ui.month, !paid);
    }
    render();
  }
  if (action === 'edit-tx') {
    ui.editingId = btn.dataset.id;
    render();
  }
  if (action === 'cancel-edit') {
    ui.editingId = null;
    render();
  }
  if (action === 'delete-tx') {
    deleteTransaction(btn.dataset.id);
    if (ui.editingId === btn.dataset.id) ui.editingId = null;
    render();
  }
  if (action === 'export-csv') {
    const blob = new Blob([transactionsCsv(ui.filters)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hearthside-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
  if (action === 'reset-data') {
    if (window.confirm('Reset the demo household back to its starting data? Your edits will be lost.')) {
      resetState();
      ui.month = latestMonth();
      ui.filters.month = ui.month;
      ui.editingId = null;
      render();
    }
  }
});

document.getElementById('household-name').textContent = HOUSEHOLD.name;
window.addEventListener('hashchange', render);
render();
