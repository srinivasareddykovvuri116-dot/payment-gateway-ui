import { useCallback, useMemo, useState } from 'react';
import { Logo } from './components/Logo';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentFlow } from './hooks/usePaymentFlow';

export function App() {
  const {
    status,
    statusMessage,
    activePayment,
    transactions,
    selectedTransactionId,
    canRetry,
    isRetryExhausted,
    submitNewPayment,
    retryPayment,
    resetFlow,
    selectTransaction,
    clearHistory,
  } = usePaymentFlow();

  // After leaving a result screen the focused button disappears,
  // so move focus to the first form field instead of the page body.
  const [focusFormOnMount, setFocusFormOnMount] = useState(false);

  const handleReset = useCallback(() => {
    resetFlow();
    setFocusFormOnMount(true);
  }, [resetFlow]);

  const handleCloseModal = useCallback(
    () => selectTransaction(null),
    [selectTransaction]
  );

  const selectedTransaction = useMemo(
    () => transactions.find((tx) => tx.id === selectedTransactionId) ?? null,
    [transactions, selectedTransactionId]
  );

  const activeTransaction = useMemo(
    () =>
      activePayment
        ? transactions.find((tx) => tx.id === activePayment.transactionId) ?? null
        : null,
    [transactions, activePayment]
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="border-b border-amber-900/50 bg-amber-950/60 px-4 py-2 text-center text-xs text-amber-200">
        Demo project for an internship assignment. Simulated gateway only — do
        not enter real card details. Use test numbers such as 4242 4242 4242
        4242.
      </div>

      <header className="border-b border-zinc-900 bg-zinc-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-100">
                Payment Gateway Sandbox
              </h1>
              <p className="text-xs text-zinc-400">
                React + Zustand + Mock Gateway Lifecycle & Retry Engine
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-block rounded-full border border-red-500/30 bg-red-950/40 px-3 py-1 font-mono text-xs text-red-300">
            6s Abort · Max 3 Retries
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6 shadow-xl">
          {status === 'Idle' ? (
            <PaymentForm
              onSubmitPayment={submitNewPayment}
              autoFocusFirstField={focusFormOnMount}
            />
          ) : (
            <StatusScreen
              status={status}
              statusMessage={statusMessage}
              activePayment={activePayment}
              transaction={activeTransaction}
              canRetry={canRetry}
              isRetryExhausted={isRetryExhausted}
              onRetry={retryPayment}
              onReset={handleReset}
            />
          )}
        </div>

        <aside className="lg:col-span-5">
          <TransactionHistory
            transactions={transactions}
            onSelectTransaction={selectTransaction}
            onClearHistory={clearHistory}
          />
        </aside>
      </main>

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;