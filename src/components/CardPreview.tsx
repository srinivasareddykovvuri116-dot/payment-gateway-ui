import type { CardType, Currency } from '../types/payment';
import { formatCardNumber } from '../utils/cardUtils';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cardType: CardType;
  amount: string;
  currency: Currency;
}

const formatDisplayAmount = (amount: string, currency: Currency): string => {
  const num = parseFloat(amount);
  const safeValue = Number.isNaN(num) || num < 0 ? 0 : num;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(safeValue);
  } catch {
    return `${currency} ${safeValue.toFixed(2)}`;
  }
};

export const CardPreview = ({
  cardholderName,
  cardNumber,
  expiryDate,
  cardType,
  amount,
  currency,
}: CardPreviewProps) => {
  const formattedNumber = formatCardNumber(cardNumber) || '•••• •••• •••• ••••';
  const displayName = cardholderName.trim()
    ? cardholderName.trim().toUpperCase()
    : 'CARDHOLDER NAME';
  const displayExpiry = expiryDate || 'MM/YY';

  return (
    <div
      aria-label="Live card preview"
      className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-neutral-950 to-red-950/70 p-5 sm:p-6 text-zinc-100 shadow-xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block h-7 w-10 rounded-md border border-amber-300/40 bg-gradient-to-tr from-amber-500/30 to-yellow-200/20"
          />
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {formatDisplayAmount(amount, currency)}
          </span>
        </div>

        <span
          data-testid="card-type-badge"
          className="rounded-full border border-red-500/40 bg-red-950/70 px-3 py-1 text-xs font-semibold tracking-wide text-red-200"
        >
          {cardType === 'Unknown' ? 'Card' : cardType}
        </span>
      </div>

      <p
        data-testid="preview-card-number"
        className="mt-7 font-mono text-lg sm:text-xl tracking-widest text-zinc-50 break-words"
      >
        {formattedNumber}
      </p>

      <div className="mt-6 flex items-end justify-between gap-4 text-xs">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400">Cardholder</p>
          <p
            data-testid="preview-cardholder-name"
            className="mt-0.5 truncate font-medium uppercase tracking-wider text-zinc-100"
          >
            {displayName}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400">Expires</p>
          <p
            data-testid="preview-expiry"
            className="mt-0.5 font-mono font-medium tracking-wider text-zinc-100"
          >
            {displayExpiry}
          </p>
        </div>
      </div>
    </div>
  );
};