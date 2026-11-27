// Hearthside Budget — seed data for the demo household.
// One household, two earners, one child. All money is stored as integer cents
// so totals never drift. Dates are ISO strings (yyyy-mm-dd).

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: 'Marta, Jon, and Lucia (9)',
  currency: 'USD',
};

export const ACCOUNTS = ['Checking', 'Savings', 'Card', 'Cash'];

export const INCOME_CATEGORIES = ['Salary', 'Side income', 'Other income'];

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining out',
  'Health',
  'Kids & school',
  'Shopping',
  'Leisure',
  'Subscriptions',
];

// Monthly spending limits per expense category, in cents.
export const SEED_BUDGETS = {
  Housing: 185000,
  Groceries: 72000,
  Utilities: 26000,
  Transport: 24000,
  'Dining out': 22000,
  Health: 18000,
  'Kids & school': 21000,
  Shopping: 26000,
  Leisure: 16000,
  Subscriptions: 6500,
};

// t: [date, type ('in'|'out'), category, payee, dollars, account, note]
const T = (date, type, category, payee, dollars, account, note = '') => ({
  date,
  type,
  category,
  payee,
  amount: Math.round(dollars * 100),
  account,
  note,
});

export const SEED_TRANSACTIONS = [
  // ---- November 2026 (current month) ----
  T('2026-11-01', 'in', 'Salary', 'Northwind Studio — Marta', 3850, 'Checking', 'Monthly salary'),
  T('2026-11-01', 'in', 'Salary', 'City Library — Jon', 2140, 'Checking', 'Monthly salary'),
  T('2026-11-01', 'out', 'Housing', 'Maple Court Properties', 1750, 'Checking', 'November rent'),
  T('2026-11-02', 'out', 'Groceries', 'FreshMart', 86.4, 'Card', 'Weekly shop'),
  T('2026-11-02', 'out', 'Transport', 'Metro Transit', 34, 'Card', 'Monthly passes x2'),
  T('2026-11-03', 'out', 'Subscriptions', 'StreamBox', 15.99, 'Card', ''),
  T('2026-11-03', 'out', 'Kids & school', 'Lucia — piano lesson', 45, 'Cash', ''),
  T('2026-11-04', 'out', 'Dining out', 'Noodle House', 38.5, 'Card', 'Family dinner'),
  T('2026-11-05', 'out', 'Utilities', 'City Power', 96.2, 'Checking', 'Electricity, Oct usage'),
  T('2026-11-05', 'out', 'Shopping', 'Northgate Books', 27.95, 'Card', 'Work reference book'),
  T('2026-11-06', 'out', 'Groceries', 'FreshMart', 64.18, 'Card', ''),
  T('2026-11-07', 'out', 'Health', 'Brightpath Pharmacy', 23.6, 'Card', 'Prescriptions'),
  T('2026-11-08', 'out', 'Leisure', 'Riverside Cinema', 31, 'Card', 'Saturday matinee x3'),
  T('2026-11-09', 'out', 'Transport', 'City Fuel Station', 52.3, 'Card', 'Petrol'),
  T('2026-11-10', 'out', 'Groceries', 'Green Acre Market', 58.75, 'Cash', 'Farmers market'),
  T('2026-11-10', 'out', 'Kids & school', 'Lucia — school trip', 18, 'Cash', 'Museum trip fee'),
  T('2026-11-11', 'out', 'Utilities', 'Aqua Municipal', 41.35, 'Checking', 'Water bill'),
  T('2026-11-12', 'out', 'Dining out', 'Cafe Lumen', 16.8, 'Card', 'Coffee with Ana'),
  T('2026-11-12', 'in', 'Side income', 'Marta — freelance logo', 240, 'Checking', 'Weekend project'),
  T('2026-11-13', 'out', 'Shopping', 'Hearth & Home', 44.99, 'Card', 'Winter blanket'),
  T('2026-11-14', 'out', 'Groceries', 'FreshMart', 91.26, 'Card', 'Weekly shop'),
  T('2026-11-15', 'out', 'Utilities', 'Fiberline Internet', 59.99, 'Checking', 'Broadband'),
  T('2026-11-15', 'out', 'Subscriptions', 'MusicWave Family', 16.99, 'Card', ''),
  T('2026-11-16', 'out', 'Health', 'Dr. Patel — dental', 85, 'Card', 'Lucia check-up'),
  T('2026-11-17', 'out', 'Transport', 'City Parking', 12, 'Cash', ''),
  T('2026-11-18', 'out', 'Groceries', 'FreshMart', 47.52, 'Card', ''),
  T('2026-11-19', 'out', 'Kids & school', 'School book fair', 22.4, 'Cash', ''),
  T('2026-11-20', 'out', 'Dining out', 'Taqueria Sol', 29.75, 'Card', ''),
  T('2026-11-21', 'out', 'Leisure', 'Community pool', 14, 'Cash', 'Swim passes'),
  T('2026-11-22', 'out', 'Groceries', 'Green Acre Market', 39.9, 'Card', ''),
  T('2026-11-23', 'out', 'Shopping', 'Stride Shoes', 68, 'Card', 'Lucia winter shoes'),
  T('2026-11-24', 'out', 'Utilities', 'City Power — heating', 88.45, 'Checking', 'Heating top-up'),
  T('2026-11-25', 'out', 'Transport', 'Metro Transit', 9.5, 'Card', 'Top-up'),
  T('2026-11-25', 'in', 'Other income', 'Sold — old bike', 120, 'Cash', 'Marketplace sale'),
  // ---- October 2026 (comparison month) ----
  T('2026-10-01', 'in', 'Salary', 'Northwind Studio — Marta', 3850, 'Checking', 'Monthly salary'),
  T('2026-10-01', 'in', 'Salary', 'City Library — Jon', 2140, 'Checking', 'Monthly salary'),
  T('2026-10-01', 'out', 'Housing', 'Maple Court Properties', 1750, 'Checking', 'October rent'),
  T('2026-10-03', 'out', 'Groceries', 'FreshMart', 102.34, 'Card', ''),
  T('2026-10-05', 'out', 'Utilities', 'City Power', 88.1, 'Checking', 'Electricity, Sep usage'),
  T('2026-10-06', 'out', 'Transport', 'Metro Transit', 34, 'Card', 'Monthly passes x2'),
  T('2026-10-08', 'out', 'Dining out', 'Noodle House', 42, 'Card', ''),
  T('2026-10-10', 'out', 'Groceries', 'Green Acre Market', 66.2, 'Cash', ''),
  T('2026-10-11', 'out', 'Kids & school', 'Lucia — piano lesson', 45, 'Cash', ''),
  T('2026-10-12', 'out', 'Health', 'Brightpath Pharmacy', 18.25, 'Card', ''),
  T('2026-10-14', 'out', 'Shopping', 'Northgate Books', 54.3, 'Card', 'Birthday gifts'),
  T('2026-10-15', 'out', 'Utilities', 'Fiberline Internet', 59.99, 'Checking', 'Broadband'),
  T('2026-10-17', 'out', 'Groceries', 'FreshMart', 88.9, 'Card', 'Weekly shop'),
  T('2026-10-18', 'out', 'Leisure', 'Botanical Gardens', 24, 'Card', 'Family day out'),
  T('2026-10-20', 'out', 'Transport', 'City Fuel Station', 48.6, 'Card', 'Petrol'),
  T('2026-10-21', 'out', 'Subscriptions', 'StreamBox', 15.99, 'Card', ''),
  T('2026-10-22', 'out', 'Groceries', 'FreshMart', 73.45, 'Card', ''),
  T('2026-10-24', 'out', 'Dining out', 'Cafe Lumen', 21.5, 'Card', ''),
  T('2026-10-25', 'in', 'Side income', 'Jon — tutoring', 180, 'Checking', 'Two evenings'),
  T('2026-10-26', 'out', 'Kids & school', 'Art supplies', 19.8, 'Cash', ''),
  T('2026-10-28', 'out', 'Utilities', 'Aqua Municipal', 39.8, 'Checking', 'Water bill'),
  T('2026-10-29', 'out', 'Shopping', 'Hearth & Home', 32.5, 'Card', 'Kitchen basics'),
  T('2026-10-30', 'out', 'Groceries', 'FreshMart', 59.12, 'Card', ''),
  T('2026-10-31', 'out', 'Leisure', 'Pumpkin patch', 28, 'Cash', 'Halloween outing'),
];

// Longer history for the overview trend chart: [monthKey, incomeCents, expenseCents]
export const MONTHLY_HISTORY = [
  ['2026-06', 599000, 412300],
  ['2026-07', 617000, 438900],
  ['2026-08', 599000, 455100],
  ['2026-09', 623000, 429800],
];

export const SEED_GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency fund',
    target: 1200000,
    saved: 845000,
    note: 'Six months of core expenses, kept in Savings.',
    contributions: [
      { date: '2026-09-01', amount: 40000, note: 'September transfer' },
      { date: '2026-10-01', amount: 40000, note: 'October transfer' },
      { date: '2026-11-01', amount: 45000, note: 'November transfer + bike sale' },
    ],
  },
  {
    id: 'goal-trip',
    name: 'Spring trip to Kyoto',
    target: 360000,
    saved: 127500,
    note: 'Flights for three plus a week in a machiya stay.',
    contributions: [
      { date: '2026-10-05', amount: 25000, note: 'First deposit' },
      { date: '2026-11-05', amount: 20000, note: 'Freelance logo fee' },
    ],
  },
  {
    id: 'goal-laptop',
    name: 'New laptop for Marta',
    target: 180000,
    saved: 64000,
    note: 'The current one is six years old and down to 40 minutes of battery.',
    contributions: [{ date: '2026-11-10', amount: 15000, note: 'Side income' }],
  },
];

// dueDay: day of month. paidMonths: monthKeys ('2026-11') in which it is settled.
export const SEED_BILLS = [
  { id: 'bill-rent', name: 'Rent — Maple Court', category: 'Housing', amount: 175000, dueDay: 1, autopay: true, paidMonths: ['2026-10', '2026-11'] },
  { id: 'bill-power', name: 'Electricity — City Power', category: 'Utilities', amount: 9620, dueDay: 5, autopay: true, paidMonths: ['2026-10', '2026-11'] },
  { id: 'bill-water', name: 'Water — Aqua Municipal', category: 'Utilities', amount: 4135, dueDay: 11, autopay: false, paidMonths: ['2026-10', '2026-11'] },
  { id: 'bill-net', name: 'Broadband — Fiberline', category: 'Utilities', amount: 5999, dueDay: 15, autopay: true, paidMonths: ['2026-10', '2026-11'] },
  { id: 'bill-phone', name: 'Mobile phones x2', category: 'Utilities', amount: 5400, dueDay: 21, autopay: true, paidMonths: ['2026-10'] },
  { id: 'bill-insurance', name: 'Home insurance', category: 'Housing', amount: 3850, dueDay: 24, autopay: false, paidMonths: ['2026-10'] },
  { id: 'bill-piano', name: 'Piano lessons — Lucia', category: 'Kids & school', amount: 18000, dueDay: 28, autopay: false, paidMonths: ['2026-10'] },
];
