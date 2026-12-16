import type { GatewayResponse, PaymentPayload } from '../types/payment';

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by issuing bank',
  'Do not honor',
  'Suspected fraud — transaction blocked',
];

export const processPaymentRequest = (
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> => {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Payment request timed out.', 'AbortError'));
      return;
    }

    const roll = Math.random();
    const isTimeoutScenario = roll >= 0.85;
    const delayMs = isTimeoutScenario ? 8000 : 2000;

    const timerId = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);

      if (roll < 0.6) {
        resolve({
          status: 'Success',
          transactionId: payload.transactionId,
          timestamp: new Date().toISOString(),
        });
      } else {
        const reason =
          FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
        resolve({
          status: 'Failed',
          transactionId: payload.transactionId,
          reason,
          timestamp: new Date().toISOString(),
        });
      }
    }, delayMs);

    const onAbort = () => {
      window.clearTimeout(timerId);
      reject(new DOMException('Payment request timed out.', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
};