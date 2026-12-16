import { useCallback, useEffect, useRef } from 'react';
import { processPaymentRequest } from '../services/mockGateway';
import { usePaymentStore } from '../store/usePaymentStore';
import type {
  CardType,
  Currency,
  PaymentFormData,
  PaymentPayload,
  Transaction,
} from '../types/payment';
import { detectCardType, stripNonDigits } from '../utils/cardUtils';

const MAX_ATTEMPTS = 3;
const FRONTEND_TIMEOUT_MS = 6000;

interface LastDraftSnapshot {
  formData: PaymentFormData;
  cardType: CardType;
  last4: string;
  numericAmount: number;
}

export const usePaymentFlow = () => {
  const status = usePaymentStore((s) => s.status);
  const statusMessage = usePaymentStore((s) => s.statusMessage);
  const activePayment = usePaymentStore((s) => s.activePayment);
  const transactions = usePaymentStore((s) => s.transactions);
  const selectedTransactionId = usePaymentStore((s) => s.selectedTransactionId);

  const setProcessing = usePaymentStore((s) => s.setProcessing);
  const setSuccess = usePaymentStore((s) => s.setSuccess);
  const setFailed = usePaymentStore((s) => s.setFailed);
  const setTimeoutState = usePaymentStore((s) => s.setTimeoutState);
  const resetFlow = usePaymentStore((s) => s.resetFlow);
  const selectTransaction = usePaymentStore((s) => s.selectTransaction);
  const clearHistory = usePaymentStore((s) => s.clearHistory);

  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutTimerRef = useRef<number | null>(null);
  const lastDraftRef = useRef<LastDraftSnapshot | null>(null);

  const clearPendingRequest = useCallback(() => {
    if (timeoutTimerRef.current !== null) {
      window.clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingRequest();
    };
  }, [clearPendingRequest]);

  const executeAttempt = useCallback(
    async (
      snapshot: LastDraftSnapshot,
      transactionId: string,
      attempt: number
    ) => {
      // Double-submit guard: ignore if a request is already in flight.
      if (usePaymentStore.getState().status === 'Processing') {
        return;
      }

      clearPendingRequest();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const context = {
        transactionId,
        attempt,
        maxAttempts: MAX_ATTEMPTS,
      };

      setProcessing(context);

      timeoutTimerRef.current = window.setTimeout(() => {
        controller.abort();
      }, FRONTEND_TIMEOUT_MS);

      const payload: PaymentPayload = {
        transactionId,
        cardholderName: snapshot.formData.cardholderName.trim(),
        last4: snapshot.last4,
        cardType: snapshot.cardType,
        expiryDate: snapshot.formData.expiryDate,
        amount: snapshot.numericAmount,
        currency: snapshot.formData.currency as Currency,
        attempt,
      };

      const baseTransaction: Omit<Transaction, 'status' | 'failureReason'> = {
        id: transactionId,
        cardholderName: payload.cardholderName,
        last4: payload.last4,
        cardType: payload.cardType,
        amount: payload.amount,
        currency: payload.currency,
        attempts: attempt,
        timestamp: new Date().toISOString(),
      };

      try {
        const response = await processPaymentRequest(payload, controller.signal);

        if (timeoutTimerRef.current !== null) {
          window.clearTimeout(timeoutTimerRef.current);
          timeoutTimerRef.current = null;
        }

        if (response.status === 'Success') {
          setSuccess(context, {
            ...baseTransaction,
            status: 'Success',
            timestamp: response.timestamp,
          });
        } else {
          const reason = response.reason || 'Payment could not be completed.';
          setFailed(context, reason, {
            ...baseTransaction,
            status: 'Failed',
            failureReason: reason,
            timestamp: response.timestamp,
          });
        }
      } catch (error: unknown) {
        if (timeoutTimerRef.current !== null) {
          window.clearTimeout(timeoutTimerRef.current);
          timeoutTimerRef.current = null;
        }

        const isAbortError =
          error instanceof DOMException && error.name === 'AbortError';

        if (isAbortError || controller.signal.aborted) {
          setTimeoutState(context, {
            ...baseTransaction,
            status: 'Timeout',
            failureReason: 'Timed out after 6 seconds',
            timestamp: new Date().toISOString(),
          });
        } else {
          const friendlyMessage =
            'Unable to reach the payment network. Please check your connection and try again.';
          setFailed(context, friendlyMessage, {
            ...baseTransaction,
            status: 'Failed',
            failureReason: friendlyMessage,
            timestamp: new Date().toISOString(),
          });
        }
      } finally {
        abortControllerRef.current = null;
      }
    },
    [clearPendingRequest, setFailed, setProcessing, setSuccess, setTimeoutState]
  );

  const submitNewPayment = useCallback(
    (formData: PaymentFormData) => {
      const digits = stripNonDigits(formData.cardNumber);
      const snapshot: LastDraftSnapshot = {
        formData,
        cardType: detectCardType(digits),
        last4: digits.slice(-4),
        numericAmount: Number(parseFloat(formData.amount).toFixed(2)),
      };

      lastDraftRef.current = snapshot;
      const newTransactionId = crypto.randomUUID();
      void executeAttempt(snapshot, newTransactionId, 1);
    },
    [executeAttempt]
  );

  const retryPayment = useCallback(() => {
    const current = usePaymentStore.getState().activePayment;
    const snapshot = lastDraftRef.current;

    if (!current || !snapshot) return;
    if (current.attempt >= current.maxAttempts) return;

    // Same transaction ID is reused so history stays free of duplicates.
    void executeAttempt(snapshot, current.transactionId, current.attempt + 1);
  }, [executeAttempt]);

  const canRetry =
    (status === 'Failed' || status === 'Timeout') &&
    activePayment !== null &&
    activePayment.attempt < activePayment.maxAttempts;

  const isRetryExhausted =
    (status === 'Failed' || status === 'Timeout') &&
    activePayment !== null &&
    activePayment.attempt >= activePayment.maxAttempts;

  return {
    status,
    statusMessage,
    activePayment,
    transactions,
    selectedTransactionId,
    canRetry,
    isRetryExhausted,
    maxAttempts: MAX_ATTEMPTS,
    submitNewPayment,
    retryPayment,
    resetFlow,
    selectTransaction,
    clearHistory,
  };
};