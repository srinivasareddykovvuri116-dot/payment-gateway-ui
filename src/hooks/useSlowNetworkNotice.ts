import { useEffect, useState } from 'react';

/**
 * Returns true when a Processing attempt has been running longer than
 * `delayMs`. `attemptKey` must change for every new attempt.
 */
export const useSlowNetworkNotice = (
  isProcessing: boolean,
  attemptKey: string,
  delayMs = 3000
): boolean => {
  const [slowFor, setSlowFor] = useState<string | null>(null);

  useEffect(() => {
    if (!isProcessing) return;
    const id = window.setTimeout(() => setSlowFor(attemptKey), delayMs);
    return () => window.clearTimeout(id);
  }, [isProcessing, attemptKey, delayMs]);

  return isProcessing && slowFor === attemptKey;
};