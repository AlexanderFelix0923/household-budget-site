// Hearthside Budget — state store.
// Loads the seed household on first run, persists every change to
// localStorage, and offers the selectors the views need (month totals,
// per-category spending, bill status). All amounts are integer cents.

import {
  SEED_BUDGETS,
  SEED_BILLS,
  SEED_GOALS,
  SEED_TRANSACTIONS,
  MONTHLY_HISTORY,
} from './data.js';
import { monthOf, shiftMonth } from './format.js';

const STORAGE_KEY = 'hearthside-budget-v1';

let idCounter = 0;
function nextId(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

function seedState() {
  return {
    budgets: { ...SEED_BUDGETS },
    transactions: SEED_TRANSACTIONS.map((t, i) => ({ id: `tx-seed-${i}`, ...t })),
    goals: structuredClone(SEED_GOALS),
    bills: structuredClone(SEED_BILLS),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the site keeps working in memory.
  }
}

export function resetState() {
  const fresh = seedState();
  state.budgets = fresh.budgets;
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  saveState();
}

// ---------- transactions ----------

export function addTransaction(tx) {
  const entry = { id: nextId('tx'), ...tx };
  state.transactions.push(entry);
  saveState();
  return entry;
}

export function updateTransaction(id, patch) {
  const entry = state.transactions.find((t) => t.id === id);
  if (!entry) return null;
  Object.assign(entry, patch);
  saveState();
  return entry;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function transactionsInMonth(monthKey) {
  return state.transactions
    .filter((t) => monthOf(t.date) === monthKey)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(monthKey) {
  let income = 0;
  let expense = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== monthKey) continue;
    if (t.type === 'in') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

export function spentByCategory(monthKey) {
  const totals = {};
  for (const t of state.transactions) {
    if (monthOf(t.date) !== monthKey || t.type !== 'out') continue;
    totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  }
  return totals;
}

export function monthsWithData() {
  const set = new Set(state.transactions.map((t) => monthOf(t.date)));
  return [...set].sort();
}

// Six-month trend: stored history plus live totals for recent months.
export function trendSeries(currentMonth) {
  const rows = new Map(MONTHLY_HISTORY.map(([m, inc, exp]) => [m, { month: m, income: inc, expense: exp }]));
  for (const m of monthsWithData()) {
    const { income, expense } = monthTotals(m);
    rows.set(m, { month: m, income, expense });
  }
  const keys = [...rows.keys()].sort();
  const start = keys.indexOf(currentMonth);
  const slice = keys.slice(Math.max(0, start - 5), start + 1);
  while (slice.length < 6 && keys.length) {
    const prev = shiftMonth(slice[0] ?? currentMonth, -1);
    if (rows.has(prev)) slice.unshift(prev);
    else break;
  }
  return slice.map((m) => rows.get(m));
}

// ---------- budgets ----------

export function setBudget(category, cents) {
  if (cents > 0) state.budgets[category] = cents;
  else delete state.budgets[category];
  saveState();
}

// ---------- goals ----------

export function addGoal(goal) {
  const entry = { id: nextId('goal'), contributions: [], ...goal };
  state.goals.push(entry);
  saveState();
  return entry;
}

export function contributeToGoal(goalId, amountCents, note, date) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || amountCents <= 0) return null;
  goal.saved = Math.min(goal.target, goal.saved + amountCents);
  goal.contributions.push({ date, amount: amountCents, note });
  saveState();
  return goal;
}

// ---------- bills ----------

export function billIsPaid(bill, monthKey) {
  return bill.paidMonths.includes(monthKey);
}

export function setBillPaid(billId, monthKey, paid) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return;
  const has = bill.paidMonths.includes(monthKey);
  if (paid && !has) bill.paidMonths.push(monthKey);
  if (!paid && has) bill.paidMonths = bill.paidMonths.filter((m) => m !== monthKey);
  saveState();
}

export function billsTotal(monthKey, onlyPaid) {
  return state.bills
    .filter((b) => !onlyPaid || billIsPaid(b, monthKey))
    .reduce((sum, b) => sum + b.amount, 0);
}
