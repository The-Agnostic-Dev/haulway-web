import type {
  BankAccount,
  City,
  Currency,
  Merchant,
  OrderStatus,
  Service,
  StatementEntry,
  Wallet,
} from './types';

export interface OpsOverview {
  city: City;
  day: string;
  currency: Currency;
  booked: number;
  delivered: number;
  cancelled: number;
  returned: number;
  waiting: number;
  on_time: number;
  on_time_rate: number | null;
  revenue_minor: number;
  riders_online: number;
  riders_active: number;
  median_minutes_to_rider: number | null;
}

export interface BoardOrder {
  id: string;
  code: string;
  status: OrderStatus;
  service: Service;
  package_size: string;
  rider_id: string | null;
  promised_at: string | null;
  confirmed_at: string | null;
  scheduled_for: string | null;
  dropoff_address: string;
  dropoff_lat: number;
  dropoff_lng: number;
  store_name: string;
  store_lat: number;
  store_lng: number;
  merchant_name: string;
  offers: number;
}

export interface BoardRider {
  id: string;
  name: string;
  vehicle_type: string;
  rating: number;
  lat: number | null;
  lng: number | null;
  recorded_at: string | null;
  is_fresh: boolean;
  active_orders: number;
}

export interface Board {
  orders: BoardOrder[];
  riders: BoardRider[];
}

export interface Candidate {
  rider_id: string;
  name: string;
  vehicle_type: string;
  rating: number;
  distance_m: number;
  score: number;
  active_orders: number;
}

export type MerchantListRow = Merchant & { orders_30d: number };

export interface AuditEntry {
  id: number;
  action: string;
  actor_name: string | null;
  after: Record<string, unknown> | null;
  created_at: string;
}

export type MerchantDetail = Merchant & {
  members: { user_id: string; full_name: string; email: string; role: string }[];
  audit: AuditEntry[];
};

export type MerchantWallet = Wallet & { recent: StatementEntry[] };

export interface Rider {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: City;
  vehicle_type: string;
  plate_number: string | null;
  status: 'pending' | 'active' | 'suspended';
  is_online: boolean;
  rating: number;
  ratings_count: number;
  created_at: string;
  trips_30d: number;
  active_orders: number;
}

export interface RiderDocument {
  id: string;
  kind: string;
  status: 'submitted' | 'approved' | 'rejected' | 'expired';
  expires_on: string | null;
  note: string | null;
  file_ref: string;
  created_at: string;
}

export interface RiderDetail extends Omit<Rider, 'trips_30d' | 'active_orders'> {
  documents: RiderDocument[];
  missing_documents: string[];
  earnings: { day: string; trips: number; total_minor: number }[];
  ratings: {
    id: string;
    stars: number;
    tags: string[];
    comment: string | null;
    code: string;
    created_at: string;
  }[];
  audit: AuditEntry[];
}

export interface CashRow {
  rider_id: string;
  name: string;
  phone: string;
  currency: Currency;
  deliveries: number;
  cash_minor: number;
  oldest_at: string;
}

export interface RiderCash {
  outstanding_minor: number;
  collections: {
    id: string;
    order_id: string;
    code: string;
    merchant_name: string;
    currency: Currency;
    amount_minor: number;
    collected_at: string;
  }[];
  remittances: {
    id: string;
    currency: Currency;
    expected_minor: number;
    received_minor: number;
    shortage_minor: number;
    method: string;
    note: string | null;
    created_at: string;
  }[];
}

export interface Hub {
  id: string;
  city: City;
  name: string;
  address: string;
  is_active: boolean;
  parcels: number;
  overdue: number;
}

export interface HubParcel {
  id: string;
  order_id: string;
  code: string;
  status: OrderStatus;
  shelf: string | null;
  recipient_name: string;
  merchant_name: string;
  received_at: string;
  keep_until: string | null;
}

export interface Incident {
  id: string;
  city: City;
  rider_id: string | null;
  rider_name: string | null;
  order_id: string | null;
  code: string | null;
  kind: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  status: 'open' | 'resolved';
  resolved_at: string | null;
  created_at: string;
}

export interface Promotion {
  id: string;
  code: string;
  description: string;
  city: City | null;
  percent_bps: number;
  amount_minor: number;
  max_discount_minor: number | null;
  min_total_minor: number;
  max_redemptions: number | null;
  per_merchant_limit: number;
  first_order_only: boolean;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  redemptions: number;
  discount_given_minor: number;
}

export interface RateCard {
  id: string;
  city: City;
  name: string;
  currency: Currency;
  service: Service;
  base_minor: number;
  per_km_minor: number;
  included_km: string;
  minimum_minor: number;
  size_multipliers: Record<'small' | 'medium' | 'large', number>;
  valid_from: string;
  valid_to: string | null;
}

export interface Surcharge {
  id: string;
  city: City;
  kind: string;
  label: string;
  amount_minor: number;
  percent_bps: number;
  rule: { from?: number; to?: number; weekdays?: number[]; zones?: string[] };
  is_active: boolean;
}

export interface Flag {
  key: string;
  description: string;
  enabled: boolean;
  rollout_bps: number;
  cities: City[];
  merchant_ids: string[];
  updated_at: string;
}

export interface Holiday {
  day: string;
  name: string;
}

export interface ServiceWindow {
  city: City;
  service: Service;
  weekday: number;
  opens_at: string;
  closes_at: string;
  cutoff_at: string | null;
  capacity: number | null;
}

export interface SupportStats {
  opened: number;
  resolved: number;
  answered_in_time: number;
  due_answers: number;
  median_response_minutes: number | null;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  open_tickets: number;
}

export type UnverifiedAccount = BankAccount & {
  owner: { type: 'merchant' | 'rider'; id: string; name: string };
};
