
export type CardType = 'Visa' | 'Mastercard' | 'Amex' | 'Unknown';

export type Currency = 'INR' | 'USD';

export type PaymentStatus = 'Idle' | 'Processing' | 'Success' | 'Failed' | 'Timeout';

export interface PaymentFormData {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface ValidationErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  amount?: string;
}

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  last4: string;
  cardType: CardType;
  expiryDate: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

export interface GatewayResponse {
  status: 'Success' | 'Failed';
  transactionId: string;
  reason?: string;
  timestamp: string;
}

export interface Transaction {
  id: string;
  cardholderName: string;
  last4: string;
  cardType: CardType;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'Idle' | 'Processing'>;
  failureReason?: string;
  attempts: number;
  timestamp: string;
}