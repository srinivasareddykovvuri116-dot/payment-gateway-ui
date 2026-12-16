import { create } from 'zustand';
import type { PaymentStatus, Transaction } from '../types/payment';
import {
  loadTransactionsFromStorage,
  saveTransactionsToStorage,
} from '../utils/storage';

export interface ActivePaymentContext {
  transactionId: string;
  attempt: number;
  maxAttempts: number;
  failureReason?: string;
}

interface PaymentStoreState {
  status: PaymentStatus;
  statusMessage: string;
  activePayment: ActivePaymentContext | null;
  transactions: Transaction[];
  selectedTransactionId: string | null;

  setProcessing: (context: ActivePaymentContext) => void;
  setSuccess: (context: ActivePaymentContext, transaction: Transaction) => void;
  setFailed: (
    context: ActivePaymentContext,
    reason: string,
    transaction: Transaction
  ) => void;
  setTimeoutState: (
    context: ActivePaymentContext,
    transaction: Transaction
  ) => void;
  resetFlow: () => void;
  selectTransaction: (id: string | null) => void;
  clearHistory: () => void;
}

const upsertTransaction = (
  list: Transaction[],
  nextTx: Transaction
): Transaction[] => {
  const index = list.findIndex((item) => item.id === nextTx.id);
  if (index === -1) {
    return [nextTx, ...list];
  }
  const updated = [...list];
  updated[index] = nextTx;
  return updated;
};

export const usePaymentStore = create<PaymentStoreState>((set) => ({
  status: 'Idle',
  statusMessage: '',
  activePayment: null,
  transactions: loadTransactionsFromStorage(),
  selectedTransactionId: null,

  setProcessing: (context) =>
    set({
      status: 'Processing',
      statusMessage: `Processing payment (Attempt ${context.attempt} of ${context.maxAttempts})...`,
      activePayment: context,
    }),

  setSuccess: (context, transaction) =>
    set((state) => {
      const nextTransactions = upsertTransaction(state.transactions, transaction);
      saveTransactionsToStorage(nextTransactions);
      return {
        status: 'Success',
        statusMessage: 'Payment completed successfully.',
        activePayment: context,
        transactions: nextTransactions,
      };
    }),

  setFailed: (context, reason, transaction) =>
    set((state) => {
      const nextTransactions = upsertTransaction(state.transactions, transaction);
      saveTransactionsToStorage(nextTransactions);
      const exhausted = context.attempt >= context.maxAttempts;
      return {
        status: 'Failed',
        statusMessage: exhausted
          ? `${reason}. Maximum of ${context.maxAttempts} attempts reached for this transaction.`
          : reason,
        activePayment: { ...context, failureReason: reason },
        transactions: nextTransactions,
      };
    }),

  setTimeoutState: (context, transaction) =>
    set((state) => {
      const nextTransactions = upsertTransaction(state.transactions, transaction);
      saveTransactionsToStorage(nextTransactions);
      const exhausted = context.attempt >= context.maxAttempts;
      return {
        status: 'Timeout',
        statusMessage: exhausted
          ? `Request timed out after 6 seconds. Maximum of ${context.maxAttempts} attempts reached.`
          : 'The gateway took too long to respond and the request was cancelled after 6 seconds.',
        activePayment: {
          ...context,
          failureReason: 'Gateway response timed out (6s limit)',
        },
        transactions: nextTransactions,
      };
    }),

  resetFlow: () =>
    set({
      status: 'Idle',
      statusMessage: '',
      activePayment: null,
    }),

  selectTransaction: (id) => set({ selectedTransactionId: id }),

  clearHistory: () => {
    saveTransactionsToStorage([]);
    set({ transactions: [], selectedTransactionId: null });
  },
}));