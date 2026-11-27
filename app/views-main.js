// Hearthside Budget — views: overview, budgets, goals, bills.

import { HOUSEHOLD, EXPENSE_CATEGORIES } from './data.js';
import { money, monthLabel, dayLabel, pct, esc } from './format.js';
import {
  state,
  monthTotals,
  spentByCategory,
  trendSeries,
  billIsPaid,
  billsTotal,
} from './store.js';
import { barChart, donutChart, paletteColor, progressBar } from './charts.js';

function summaryCards(month) {
  const { income, expense, net } = monthTotals(month);
  const rate = income > 0 ? Math.round((net / income) * 100) : 0;
  return `
  <section class="cards">
    <article class="card"><h3>Income</h3><p class="big in">${money(income)}</p><p class="sub">${esc(HOUSEHOLD.members)}</p></article>
    <article class="card"><h3>Spent</h3><p class="big out">${money(expense)}</p><p class="sub">across ${Object.keys(spentByCategory(month)).length} categories</p></article>
    <article class="card"><h3>Left this month</h3><p class="big ${net < 0 ? 'out' : 'in'}">${money(net)}</p><p class="sub">income minus spending</p></article>
    <article class="card"><h3>Savings rate</h3><p class="big">${rate}%</p><p class="sub">share of income kept</p></article>
  </section>`;
}

export function overviewView(month) {
  const spent = spentByCategory(month);
  const watch = EXPENSE_CATEGORIES.map((c) => ({
    category: c,
    limit: state.budgets[c] ?? 0,
    used: spent[c] ?? 0,
  }))
    .filter((r) => r.limit > 0)
    .sort((a, b) => b.used / b.limit - a.used / a.limit)
    .slice(0, 4);

  const series = trendSeries(month).map((r) => ({ ...r, label: r.month.slice(5) === '01' ? 'Jan' : new Date(Date.UTC(2026, Number(r.month.slice(5)) - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }));
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 8);
  const due = state.bills
    .filter((b) => !billIsPaid(b, month))
    .sort((a, b) => a.dueDay - b.dueDay);

  return `
  <h2 class="page-title">${monthLabel(month)} at a glance</h2>
  ${summaryCards(month)}
  <section class="panel">
    <div class="panel-head"><h3>Income vs spending — last 6 months</h3><p class="legend"><span class="dot teal"></span>Income <span class="dot amber"></span>Spending</p></div>
    ${barChart(series)}
  </section>
  <div class="cols">
    <section class="panel">
      <div class="panel-head"><h3>Budget watch</h3><a href="#/budgets">All budgets</a></div>
      ${watch
        .map(
          (r) => `
        <div class="watch-row">
          <div class="watch-top"><span>${esc(r.category)}</span><span>${money(r.used)} of ${money(r.limit)} · ${pct(r.used, r.limit)}%</span></div>
          ${progressBar(r.used, r.limit)}
        </div>`,
        )
        .join('')}
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Still to pay in ${monthLabel(month).split(' ')[0]}</h3><a href="#/bills">All bills</a></div>
      ${
        due.length
          ? due
              .map(
                (b) => `
        <div class="bill-row"><span>${esc(b.name)}</span><span class="muted">due ${b.dueDay}</span><strong>${money(b.amount)}</strong></div>`,
              )
              .join('')
          : '<p class="muted">Every bill for this month is marked paid. Nicely done.</p>'
      }
    </section>
  </div>
  <section class="panel">
    <div class="panel-head"><h3>Recent activity</h3><a href="#/transactions">All transactions</a></div>
    <ul class="tx-list">
      ${recent
        .map(
          (t) => `
      <li><span class="tx-date">${dayLabel(t.date)}</span><span class="tx-payee">${esc(t.payee)}<small>${esc(t.category)}</small></span><span class="tx-amt ${t.type}">${t.type === 'in' ? '+' : '-'}${money(t.amount)}</span></li>`,
        )
        .join('')}
    </ul>
  </section>`;
}

export function budgetsView(month) {
  const spent = spentByCategory(month);
  const rows = EXPENSE_CATEGORIES.map((c) => ({
    category: c,
    limit: state.budgets[c] ?? 0,
    used: spent[c] ?? 0,
  }));
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);
  return `
  <h2 class="page-title">Budgets — ${monthLabel(month)}</h2>
  <p class="lede">One monthly limit per category. Edit a limit and press Save — the watch bars, totals and warnings update everywhere.</p>
  <section class="panel">
    ${rows
      .map((r) => {
        const left = r.limit - r.used;
        return `
      <div class="budget-row">
        <div class="budget-main">
          <div class="watch-top"><strong>${esc(r.category)}</strong>
          <span class="${left < 0 ? 'over-text' : 'muted'}">${money(r.used)} spent · ${left < 0 ? `${money(-left)} over` : `${money(left)} left`}</span></div>
          ${progressBar(r.used, r.limit)}
        </div>
        <form class="limit-form" data-form="limit" data-category="${esc(r.category)}">
          <label>Limit $<input type="number" name="limit" min="0" step="1" value="${(r.limit / 100).toFixed(0)}" required></label>
          <button type="submit">Save</button>
        </form>
      </div>`;
      })
      .join('')}
    <div class="budget-total"><span>Total budget</span><strong>${money(totalUsed)} of ${money(totalLimit)}</strong></div>
  </section>`;
}

export function goalsView() {
  return `
  <h2 class="page-title">Savings goals</h2>
  <p class="lede">Money set aside on purpose. Add a contribution when you move money over — the progress and history update right away.</p>
  <div class="goal-grid">
  ${state.goals
    .map(
      (g) => `
    <article class="panel goal">
      <h3>${esc(g.name)}</h3>
      <p class="muted">${esc(g.note)}</p>
      <p class="big">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
      ${progressBar(g.saved, g.target)}
      <p class="muted">${pct(g.saved, g.target)}% there · ${money(g.target - g.saved)} to go</p>
      <form data-form="contribute" data-goal="${g.id}" class="contrib-form">
        <input type="number" name="amount" min="1" step="1" placeholder="Add $" required>
        <input type="text" name="note" placeholder="Note (optional)" maxlength="60">
        <button type="submit">Add</button>
      </form>
      <ul class="contrib-list">
        ${g.contributions
          .slice(-3)
          .reverse()
          .map((c) => `<li>${dayLabel(c.date)} — ${money(c.amount)}${c.note ? ` · ${esc(c.note)}` : ''}</li>`)
          .join('')}
      </ul>
    </article>`,
    )
    .join('')}
  </div>
  <section class="panel">
    <h3>Start a new goal</h3>
    <form data-form="goal" class="goal-form">
      <label>Name <input type="text" name="name" maxlength="48" placeholder="e.g. Summer holiday" required></label>
      <label>Target $ <input type="number" name="target" min="1" step="1" placeholder="1500" required></label>
      <label>Note <input type="text" name="note" maxlength="90" placeholder="Why this goal matters"></label>
      <button type="submit">Create goal</button>
    </form>
  </section>`;
}

export function billsView(month) {
  const total = billsTotal(month, false);
  const paidTotal = billsTotal(month, true);
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  return `
  <h2 class="page-title">Bills — ${monthLabel(month)}</h2>
  <p class="lede">The regular bills that keep the house running. Mark one paid when it settles; autopay bills are flagged so you know which ones need a hand.</p>
  <section class="cards">
    <article class="card"><h3>Bills this month</h3><p class="big">${money(total)}</p><p class="sub">${state.bills.length} regular bills</p></article>
    <article class="card"><h3>Paid so far</h3><p class="big in">${money(paidTotal)}</p><p class="sub">${state.bills.filter((b) => billIsPaid(b, month)).length} of ${state.bills.length} settled</p></article>
    <article class="card"><h3>Still due</h3><p class="big out">${money(total - paidTotal)}</p><p class="sub">before the month ends</p></article>
  </section>
  <section class="panel">
    ${sorted
      .map((b) => {
        const paid = billIsPaid(b, month);
        return `
      <div class="bill-item ${paid ? 'is-paid' : ''}">
        <div>
          <strong>${esc(b.name)}</strong>
          <p class="muted">${esc(b.category)} · due on the ${b.dueDay}${b.dueDay === 1 ? 'st' : b.dueDay === 21 ? 'st' : 'th'} ${b.autopay ? '· autopay' : '· pay manually'}</p>
        </div>
        <span class="bill-amt">${money(b.amount)}</span>
        <button type="button" data-action="toggle-bill" data-bill="${b.id}" class="${paid ? 'ghost' : ''}">${paid ? 'Paid ✓ — undo' : 'Mark paid'}</button>
      </div>`;
      })
      .join('')}
  </section>`;
}

export function reportView(month, prevMonth) {
  const spent = spentByCategory(month);
  const parts = Object.entries(spent)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  const { income, expense, net } = monthTotals(month);
  const prev = monthTotals(prevMonth);
  const prevSpent = spentByCategory(prevMonth);
  const movers = EXPENSE_CATEGORIES.map((c) => ({
    category: c,
    delta: (spent[c] ?? 0) - (prevSpent[c] ?? 0),
  }))
    .filter((m) => m.delta !== 0)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 4);
  const payees = {};
  for (const t of state.transactions) {
    if (t.type !== 'out' || t.date.slice(0, 7) !== month) continue;
    payees[t.payee] = (payees[t.payee] ?? 0) + t.amount;
  }
  const topPayees = Object.entries(payees).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rate = income > 0 ? Math.round((net / income) * 100) : 0;
  return `
  <h2 class="page-title">Report — ${monthLabel(month)}</h2>
  <p class="lede">The month in one page: where the money went, how it compares with ${monthLabel(prevMonth)}, and what to watch next.</p>
  <div class="cols">
    <section class="panel center">
      <h3>Spending by category</h3>
      ${donutChart(parts)}
      <ul class="legend-list">
        ${parts.map((p, i) => `<li><span class="dot" style="background:${paletteColor(i)}"></span>${esc(p.label)}<strong>${money(p.value)}</strong><span class="muted">${pct(p.value, expense)}%</span></li>`).join('')}
      </ul>
    </section>
    <section class="panel">
      <h3>Month in numbers</h3>
      <ul class="stat-list">
        <li><span>Income</span><strong>${money(income)}</strong></li>
        <li><span>Spending</span><strong>${money(expense)}</strong></li>
        <li><span>Kept (saved)</span><strong>${money(net)}</strong></li>
        <li><span>Savings rate</span><strong>${rate}%</strong></li>
        <li><span>vs last month — income</span><strong>${income - prev.income >= 0 ? '+' : '-'}${money(Math.abs(income - prev.income))}</strong></li>
        <li><span>vs last month — spending</span><strong>${expense - prev.expense >= 0 ? '+' : '-'}${money(Math.abs(expense - prev.expense))}</strong></li>
      </ul>
      <h3>Biggest changes by category</h3>
      <ul class="stat-list">
        ${movers.map((m) => `<li><span>${esc(m.category)}</span><strong class="${m.delta > 0 ? 'out' : 'in'}">${m.delta > 0 ? '+' : '-'}${money(Math.abs(m.delta))}</strong></li>`).join('')}
      </ul>
      <h3>Top places the money went</h3>
      <ul class="stat-list">
        ${topPayees.map(([name, amt]) => `<li><span>${esc(name)}</span><strong>${money(amt)}</strong></li>`).join('')}
      </ul>
    </section>
  </div>`;
}
