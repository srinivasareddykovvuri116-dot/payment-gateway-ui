import type { Transaction } from '../types/payment';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelectTransaction: (id: string) => void;
  onClearHistory: () => void;
}

const statusBadgeClasses: Record<Transaction['status'], string> = {
  Success: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  Failed: 'border-red-500/40 bg-red-950/50 text-red-300',
  Timeout: 'border-orange-500/40 bg-orange-950/50 text-orange-300',
};

const formatTimestamp = (iso: string): string =>
  new Date(iso).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export const TransactionHistory = ({
  transactions,
  onSelectTransaction,
  onClearHistory,
}: TransactionHistoryProps) => {
  return (
    <section
      aria-labelledby="transaction-history-heading"
      className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 sm:p-6 shadow-xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="transaction-history-heading"
            className="text-lg font-semibold text-zinc-100"
          >
            Transaction History
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Persisted in localStorage. Click an item to inspect full details.
          </p>
        </div>

        {transactions.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="rounded-lg border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-red-500/50 hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Clear
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
          No transactions recorded yet. Submit a payment to see it here.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => onSelectTransaction(tx.id)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-left transition hover:border-zinc-700 hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm font-semibold text-zinc-100">
                    {tx.currency} {tx.amount.toFixed(2)}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadgeClasses[tx.status]}`}
                  >
                    {tx.status}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-400">
                  <span className="truncate font-mono" title={tx.id}>
                    ID: {tx.id.slice(0, 8)}…
                  </span>
                  <time dateTime={tx.timestamp} className="shrink-0">
                    {formatTimestamp(tx.timestamp)}
                  </time>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};