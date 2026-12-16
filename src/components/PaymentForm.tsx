import type { PaymentFormData } from '../types/payment';
import { usePaymentForm } from '../hooks/usePaymentForm';
import { CardPreview } from './CardPreview';
import { FormField } from './FormField';
import {
  FIELD_INPUT_CLASS,
  FIELD_LABEL_CLASS,
  FIELD_OK_CLASS,
} from './formStyles';

interface PaymentFormProps {
  onSubmitPayment: (data: PaymentFormData) => void;
  autoFocusFirstField?: boolean;
}

export const PaymentForm = ({
  onSubmitPayment,
  autoFocusFirstField = false,
}: PaymentFormProps) => {
  const {
    formData,
    cardType,
    cvvMaxLength,
    formValid,
    getError,
    handleChange,
    handleBlur,
    handleSubmit,
  } = usePaymentForm({ onSubmit: onSubmitPayment });

  return (
    <section aria-labelledby="payment-form-heading" className="space-y-6">
      <div>
        <h2 id="payment-form-heading" className="text-lg font-semibold text-zinc-100">
          Card & Payment Details
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          All fields validate as you type or leave a field. No third-party SDKs used.
        </p>
      </div>

      <CardPreview
        cardholderName={formData.cardholderName}
        cardNumber={formData.cardNumber}
        expiryDate={formData.expiryDate}
        cardType={cardType}
        amount={formData.amount}
        currency={formData.currency}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="cardholderName"
          label="Cardholder Name"
          type="text"
          autoComplete="cc-name"
          placeholder="Tony Stark"
          autoFocus={autoFocusFirstField}
          value={formData.cardholderName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={getError('cardholderName')}
        />

        <FormField
          id="cardNumber"
          label="Card Number"
          mono
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={formData.cardNumber}
          onChange={handleChange}
          onBlur={handleBlur}
          error={getError('cardNumber')}
          labelAside={
            <span className="text-xs text-zinc-400">
              Detected: <strong className="text-zinc-200">{cardType}</strong>
            </span>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="expiryDate"
            label="Expiry Date (MM/YY)"
            mono
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="08/28"
            maxLength={5}
            value={formData.expiryDate}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('expiryDate')}
          />

          <FormField
            id="cvv"
            label={`CVV (${cvvMaxLength} digits)`}
            mono
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={cardType === 'Amex' ? '1234' : '123'}
            maxLength={cvvMaxLength}
            value={formData.cvv}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('cvv')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <FormField
              id="amount"
              label="Amount"
              mono
              type="text"
              inputMode="decimal"
              placeholder="1500.00"
              value={formData.amount}
              onChange={handleChange}
              onBlur={handleBlur}
              error={getError('amount')}
            />
          </div>

          <div>
            <label htmlFor="currency" className={FIELD_LABEL_CLASS}>
              Currency
            </label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className={`${FIELD_INPUT_CLASS} ${FIELD_OK_CLASS}`}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={!formValid}
          className="mt-2 w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          Pay Now
        </button>
      </form>
    </section>
  );
};