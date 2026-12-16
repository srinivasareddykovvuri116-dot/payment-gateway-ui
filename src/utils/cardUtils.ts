import type { CardType } from '../types/payment';

export const stripNonDigits = (value: string): string => value.replace(/\D/g, '');

export const detectCardType = (cardNumber: string): CardType => {
  const digits = stripNonDigits(cardNumber);
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'Mastercard';
  }
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Unknown';
};

export const formatCardNumber = (value: string): string => {
  const allDigits = stripNonDigits(value);
  const maxDigits = detectCardType(allDigits) === 'Amex' ? 15 : 16;
  const digits = allDigits.slice(0, maxDigits);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

export const formatExpiryDate = (value: string): string => {
  const digits = stripNonDigits(value).slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
};

export const sanitizeCvv = (value: string, cardType: CardType): string =>
  stripNonDigits(value).slice(0, cardType === 'Amex' ? 4 : 3);

export const sanitizeAmountInput = (value: string): string => {
  const cleaned = value.replace(/[^0-9.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join('').slice(0, 2)}`;
};

// Kept for optional stricter validation (not enforced by the form).
export const isValidLuhn = (cardNumber: string): boolean => {
  const digits = stripNonDigits(cardNumber);
  if (digits.length < 13) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};