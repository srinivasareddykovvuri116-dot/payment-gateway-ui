import type { Transaction } from '../types/payment';

const STORAGE_KEY = 'payflow_transactions_v1';

export const loadTransactionsFromStorage = (): Transaction[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Transaction[];
  } catch {
    return [];
  }
};

export const saveTransactionsToStorage = (transactions: Transaction[]): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota or restricted environment errors in UI
  }
};