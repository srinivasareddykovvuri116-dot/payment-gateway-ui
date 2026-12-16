import { useCallback, useMemo, useState } from 'react';
import type { ChangeEvent, FocusEvent, FormEvent } from 'react';
import type {
  Currency,
  PaymentFormData,
  ValidationErrors,
} from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatExpiryDate,
  sanitizeAmountInput,
  sanitizeCvv,
} from '../utils/cardUtils';
import { isFormValid, validateField } from '../utils/validation';

type FieldName = Exclude<keyof PaymentFormData, 'currency'>;
type TouchedMap = Partial<Record<FieldName, boolean>>;

const INITIAL_FORM: PaymentFormData = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

const formatFieldValue = (
  field: FieldName,
  raw: string,
  currentCardNumber: string
): string => {
  switch (field) {
    case 'cardNumber':
      return formatCardNumber(raw);
    case 'expiryDate':
      return formatExpiryDate(raw);
    case 'cvv':
      return sanitizeCvv(raw, detectCardType(currentCardNumber));
    case 'amount':
      return sanitizeAmountInput(raw);
    default:
      return raw;
  }
};

interface UsePaymentFormOptions {
  onSubmit: (data: PaymentFormData) => void;
}

export const usePaymentForm = ({ onSubmit }: UsePaymentFormOptions) => {
  const [formData, setFormData] = useState<PaymentFormData>(INITIAL_FORM);
  const [touched, setTouched] = useState<TouchedMap>({});
  const [errors, setErrors] = useState<ValidationErrors>({});

  const cardType = useMemo(
    () => detectCardType(formData.cardNumber),
    [formData.cardNumber]
  );
  const cvvMaxLength = cardType === 'Amex' ? 4 : 3;
  const formValid = useMemo(() => isFormValid(formData), [formData]);

  const revalidate = useCallback(
    (fields: FieldName[], form: PaymentFormData) => {
      setErrors((prev) => {
        const updated: ValidationErrors = { ...prev };
        fields.forEach((f) => {
          updated[f] = validateField(f, form[f], form);
        });
        return updated;
      });
    },
    []
  );

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const name = e.target.name as keyof PaymentFormData;
    const raw = e.target.value;

    if (name === 'currency') {
      setFormData((prev) => ({ ...prev, currency: raw as Currency }));
      return;
    }

    const next: PaymentFormData = {
      ...formData,
      [name]: formatFieldValue(name, raw, formData.cardNumber),
    };

    // Card type can change the allowed CVV length, so re-trim it.
    if (name === 'cardNumber') {
      next.cvv = sanitizeCvv(next.cvv, detectCardType(next.cardNumber));
    }

    setFormData(next);

    const fieldsToValidate: FieldName[] = [];
    if (touched[name]) fieldsToValidate.push(name);
    if (name === 'cardNumber' && touched.cvv) fieldsToValidate.push('cvv');
    if (fieldsToValidate.length > 0) revalidate(fieldsToValidate, next);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = e.target.name as keyof PaymentFormData;
    if (name === 'currency') return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    revalidate([name], formData);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formValid) return;
    onSubmit(formData);
  };

  // Only expose an error once the user has interacted with the field.
  const getError = (field: FieldName): string | undefined =>
    touched[field] ? errors[field] : undefined;

  return {
    formData,
    cardType,
    cvvMaxLength,
    formValid,
    getError,
    handleChange,
    handleBlur,
    handleSubmit,
  };
};