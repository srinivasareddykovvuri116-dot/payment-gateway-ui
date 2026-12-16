import type { CardType, PaymentFormData, ValidationErrors } from '../types/payment';
import { detectCardType, stripNonDigits } from './cardUtils';

const AMOUNT_FORMAT_REGEX = /^\d+(\.\d{1,2})?$/;

export const validateField = (
  name: keyof PaymentFormData,
  value: string,
  formData: PaymentFormData
): string | undefined => {
  switch (name) {
    case 'cardholderName': {
      const trimmed = value.trim();
      if (!trimmed) return 'Cardholder name is required.';
      if (trimmed.length < 2) return 'Enter at least 2 characters.';
      if (!/^[\p{L}\s.'-]+$/u.test(trimmed)) {
        return 'Name can only contain letters, spaces, dots, hyphens, or apostrophes.';
      }
      return undefined;
    }

    case 'cardNumber': {
      const digits = stripNonDigits(value);
      const cardType = detectCardType(digits);
      const expectedLength = cardType === 'Amex' ? 15 : 16;

      if (!digits) return 'Card number is required.';
      if (digits.length !== expectedLength) {
        return `${cardType === 'Amex' ? 'Amex' : 'Card'} number must be ${expectedLength} digits.`;
      }
      return undefined;
    }

    case 'expiryDate': {
      if (!value) return 'Expiry date is required.';
      const match = /^(\d{2})\/(\d{2})$/.exec(value);
      if (!match) return 'Use MM/YY format.';

      const month = parseInt(match[1], 10);
      const year = 2000 + parseInt(match[2], 10);

      if (month < 1 || month > 12) return 'Invalid month (01–12).';

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return 'Card has expired.';
      }
      return undefined;
    }

    case 'cvv': {
      const digits = stripNonDigits(value);
      const cardType: CardType = detectCardType(formData.cardNumber);
      const requiredLen = cardType === 'Amex' ? 4 : 3;

      if (!digits) return 'CVV is required.';
      if (digits.length !== requiredLen) {
        return `CVV must be ${requiredLen} digits${cardType === 'Amex' ? ' for Amex' : ''}.`;
      }
      return undefined;
    }

    case 'amount': {
      const trimmed = value.trim();
      const num = parseFloat(trimmed);
      if (!trimmed || Number.isNaN(num)) return 'Amount is required.';
      if (!AMOUNT_FORMAT_REGEX.test(trimmed)) {
        return 'Enter a valid amount with up to 2 decimal places.';
      }
      if (num <= 0) return 'Amount must be greater than 0.';
      if (num > 1_000_000) return 'Amount exceeds single transaction limit.';
      return undefined;
    }

    default:
      return undefined;
  }
};

export const validateAllFields = (formData: PaymentFormData): ValidationErrors => {
  const errors: ValidationErrors = {};
  (Object.keys(formData) as Array<keyof PaymentFormData>).forEach((key) => {
    if (key === 'currency') return;
    const error = validateField(key, formData[key], formData);
    if (error) errors[key] = error;
  });
  return errors;
};

export const isFormValid = (formData: PaymentFormData): boolean => {
  return Object.keys(validateAllFields(formData)).length === 0;
};