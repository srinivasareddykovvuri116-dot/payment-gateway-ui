import { useEffect, useRef } from 'react';
import type { Transaction } from '../types/payment';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export const TransactionDetailModal = ({
  transaction,
  onClose,
}: TransactionDetailModalProps) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const isOpen = transaction !== null;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!transaction) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="tx-modal-title" className="text-lg font-semibold">
              Transaction Details
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400">
              {new Date(transaction.timestamp).toLocaleString()}
            </p>
          </div>
          <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs font-medium">
            {transaction.status}
          </span>
        </div>

        <dl className="space-y-2.5 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Transaction ID</dt>
            <dd className="break-all text-right font-mono text-zinc-200">{transaction.id}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Amount</dt>
            <dd className="font-mono font-semibold text-zinc-100">
              {transaction.currency} {transaction.amount.toFixed(2)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Cardholder</dt>
            <dd className="text-zinc-200">{transaction.cardholderName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Card</dt>
            <dd className="font-mono text-zinc-200">
              {transaction.cardType} •••• {transaction.last4}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-zinc-400">Attempts Used</dt>
            <dd className="font-mono text-zinc-200">{transaction.attempts} / 3</dd>
          </div>
          {transaction.failureReason && (
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-400">Outcome Note</dt>
              <dd className="text-right text-red-300">{transaction.failureReason}</dd>
            </div>
          )}
        </dl>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Close
        </button>
      </div>
    </div>
  );
};