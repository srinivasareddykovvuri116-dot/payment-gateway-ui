import { useEffect, useRef } from 'react';
import type { ActivePaymentContext } from '../store/usePaymentStore';
import type { PaymentStatus, Transaction } from '../types/payment';
import { useSlowNetworkNotice } from '../hooks/useSlowNetworkNotice';

type ActiveStatus = Exclude<PaymentStatus, 'Idle'>;

interface StatusScreenProps {
  status: ActiveStatus;
  statusMessage: string;
  activePayment: ActivePaymentContext | null;
  transaction: Transaction | null;
  canRetry: boolean;
  isRetryExhausted: boolean;
  onRetry: () => void;
  onReset: () => void;
}

const TITLE_BY_STATUS: Record<ActiveStatus, string> = {
  Processing: 'Processing Transaction',
  Success: 'Payment Successful',
  Failed: 'Payment Failed',
  Timeout: 'Request Timed Out',
};

const BADGE_TONE: Record<ActiveStatus, string> = {
  Processing: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  Success: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200',
  Failed: 'border-red-500/40 bg-red-950/50 text-red-200',
  Timeout: 'border-orange-500/40 bg-orange-950/50 text-orange-200',
};

export const StatusScreen = ({
  status,
  statusMessage,
  activePayment,
  transaction,
  canRetry,
  isRetryExhausted,
  onRetry,
  onReset,
}: StatusScreenProps) => {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [status, activePayment?.attempt]);

  const attemptKey = activePayment
    ? `${activePayment.transactionId}-${activePayment.attempt}`
    : 'none';
  const isSlow = useSlowNetworkNotice(status === 'Processing', attemptKey);

  const maxAttempts = activePayment?.maxAttempts ?? 3;
  const nextAttempt = (activePayment?.attempt ?? 1) + 1;
  const showRetryButton = canRetry || isRetryExhausted;

  return (
    <section
      aria-live="polite"
      aria-atomic="true"
      className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 text-zinc-100 shadow-xl space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${BADGE_TONE[status]}`}
        >
          {status === 'Processing' && (
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-amber-300 border-t-transparent"
            />
          )}
          {status}
        </span>

        {activePayment && (
          <span className="font-mono text-xs text-zinc-400">
            Attempt {activePayment.attempt} of {activePayment.maxAttempts}
          </span>
        )}
      </div>

      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold text-zinc-100 focus:outline-none"
        >
          {TITLE_BY_STATUS[status]}
        </h2>
        <p className="mt-2 text-sm text-zinc-300">{statusMessage}</p>
        {isSlow && (
          <p className="mt-2 text-xs text-amber-300">
            This is taking longer than usual. Please don&apos;t close or refresh
            the page — we&apos;ll cancel automatically after 6 seconds.
          </p>
        )}
      </div>

      {status !== 'Processing' && transaction && (
        <dl className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Amount</dt>
            <dd className="font-mono font-semibold text-zinc-100">
              {transaction.currency} {transaction.amount.toFixed(2)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Card</dt>
            <dd className="font-mono text-zinc-200">
              {transaction.cardType} •••• {transaction.last4}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Attempts used</dt>
            <dd className="font-mono text-zinc-200">
              {transaction.attempts} / {maxAttempts}
            </dd>
          </div>
        </dl>
      )}

      {activePayment && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs text-zinc-400">
          <p className="uppercase tracking-wider text-[10px] text-zinc-500">
            Transaction ID (idempotency key)
          </p>
          <p className="mt-1 break-all font-mono text-zinc-200">
            {activePayment.transactionId}
          </p>
        </div>
      )}

      {isRetryExhausted && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200"
        >
          Retry limit reached ({maxAttempts} attempts). Please start a new
          payment if you wish to try again.
        </div>
      )}

      {status !== 'Processing' && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {showRetryButton && (
            <button
              type="button"
              onClick={onRetry}
              disabled={!canRetry}
              className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:hover:bg-zinc-800"
            >
              {canRetry
                ? `Retry Payment (Attempt ${nextAttempt} of ${maxAttempts})`
                : 'Retry unavailable'}
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 focus:ring-offset-zinc-950"
          >
            {status === 'Success' ? 'New Payment' : 'Back to Form'}
          </button>
        </div>
      )}
    </section>
  );
};