import type { Currency } from './types';

export interface Wallet {
  currency: Currency;
  balance_minor: number;
  held_minor: number;
  available_minor: number;
  credit_limit_minor: number;
  owed_minor: number;
  with_riders_minor: number;
  next_payout_minor: number;
}

export interface StatementEntry {
  id: number;
  kind: string;
  description: string;
  reference: string | null;
  order_id: string | null;
  order_code: string | null;
  amount_minor: number;
  balance_after_minor: number;
  created_at: string;
}

export interface Payment {
  id: string;
  purpose: 'topup' | 'order';
  order_id: string | null;
  provider: string;
  currency: Currency;
  amount_minor: number;
  refunded_minor: number;
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled';
  checkout_url: string | null;
  failure_reason: string | null;
  paid_at: string | null;
  created_at: string;
}

export type PayoutStatus =
  'pending' | 'processing' | 'sent' | 'paid' | 'failed' | 'reversed' | 'held';

export interface Payout {
  id: string;
  payee: { type: 'merchant' | 'rider'; id: string; name?: string };
  currency: Currency;
  gross_minor: number;
  fee_minor: number;
  net_minor: number;
  status: PayoutStatus;
  bank_name: string | null;
  account_last4: string | null;
  failure_reason: string | null;
  business_date: string;
  paid_at: string | null;
  created_at: string;
}

export interface PayoutLine {
  id: string;
  kind: string;
  amount_minor: number;
  business_date: string;
  code: string | null;
  recipient_name: string | null;
  delivered_at: string | null;
}

export type PayoutDetail = Payout & {
  lines: PayoutLine[];
  provider?: string | null;
  provider_ref?: string | null;
};

export interface Invoice {
  id: string;
  number: string;
  merchant: { id: string; name?: string };
  currency: Currency;
  period_start: string;
  period_end: string;
  subtotal_minor: number;
  vat_minor: number;
  total_minor: number;
  paid_minor: number;
  open_minor: number;
  status: 'issued' | 'part_paid' | 'paid' | 'overdue' | 'void';
  issued_at: string;
  due_on: string;
  paid_at: string | null;
}

export interface InvoiceDetail extends Invoice {
  lines: {
    id: number;
    order_id: string | null;
    description: string;
    quantity: number;
    unit_minor: number;
    amount_minor: number;
  }[];
}

export interface BankAccount {
  id: string;
  currency: Currency;
  bank_code: string;
  bank_name: string;
  account_last4: string;
  account_name: string;
  verified: boolean;
  is_primary: boolean;
}

export interface Bank {
  code: string;
  name: string;
  digits: number;
}

export interface Claim {
  id: string;
  order: { id: string; code: string };
  merchant: { id: string; name: string };
  kind: 'lost' | 'damaged' | 'missing_items';
  description: string;
  currency: Currency;
  claimed_minor: number;
  approved_minor: number | null;
  declared_value_minor: number;
  status: 'submitted' | 'approved' | 'rejected' | 'paid';
  decision_note: string | null;
  decided_at: string | null;
  created_at: string;
}

export interface Refund {
  id: string;
  order_id: string | null;
  code?: string;
  merchant: { id: string; name?: string };
  currency: Currency;
  amount_minor: number;
  destination: 'wallet' | 'source';
  reason: string;
  status: 'requested' | 'approved' | 'processing' | 'completed' | 'rejected' | 'failed';
  requested_by?: string | null;
  approved_at: string | null;
  completed_at: string | null;
  created_at: string;
}
