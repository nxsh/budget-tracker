import type { AppData, Transaction } from './types';
import { DEFAULT_CATEGORIES } from './types';

const STORAGE_KEY = 'budget-tracker-data';

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      return {
        ...parsed,
        categories: parsed.categories || [...DEFAULT_CATEGORIES],
        transactions: parsed.transactions || [],
        startingMoney: parsed.startingMoney ?? 0,
        month: parsed.month || getCurrentMonth(),
      };
    }
  } catch {
    // ignore
  }
  return {
    transactions: [],
    categories: [...DEFAULT_CATEGORIES],
    startingMoney: 0,
    month: getCurrentMonth(),
  };
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function exportTransactionsCSV(transactions: Transaction[]): string {
  const headers = ['Date', 'Description', 'Category', 'Vendor', 'Amount', 'Account', 'Splitwise', 'Notes'];
  const rows = transactions.map(t => [
    t.date,
    `"${t.description.replace(/"/g, '""')}"`,
    t.category,
    `"${t.vendor.replace(/"/g, '""')}"`,
    t.amount.toFixed(2),
    t.account,
    t.splitwise ? 'Yes' : 'No',
    `"${t.notes.replace(/"/g, '""')}"`,
  ].join(','));
  return [headers.join(','), ...rows].join('\n');
}
