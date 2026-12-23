export * from './billing-types';

export type Currency = 'NGN' | 'GHS' | 'KES';
export type City = 'lagos' | 'accra' | 'nairobi';
export type Service = 'standard' | 'same_day' | 'scheduled';
export type PackageSize = 'small' | 'medium' | 'large';

export interface Page<T> {
  data: T[];
  page: { next_cursor: string | null };
}

export type StaffRole = 'ops' | 'support' | 'finance' | 'admin';
export type MerchantRole = 'owner' | 'manager' | 'staff';

export interface Membership {
  id: string;
  name: string;
  slug: string;
  city: City;
  currency: Currency;
  status: 'pending' | 'active' | 'suspended';
  role: MerchantRole;
}

export interface Me {
  id: string;
  email: string;
  phone: string | null;
  full_name: string;
  role: 'merchant' | 'rider' | StaffRole;
  kind: 'merchant_user' | 'rider' | 'staff' | 'user';
  merchant_id: string | null;
  merchant_role: MerchantRole | null;
  memberships: Membership[];
}

export type OrderStatus =
  | 'quoted'
  | 'pending_payment'
  | 'confirmed'
  | 'searching'
  | 'assigned'
  | 'arrived_pickup'
  | 'picked_up'
  | 'in_transit'
  | 'arrived_dropoff'
  | 'delivered'
  | 'failed_attempt'
  | 'returning'
  | 'returned'
  | 'cancelled';

export interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  store_id: string;
  customer_id: string | null;
  city: City;
  service: Service;
  recipient: { name: string; phone: string };
  dropoff: { address: string; lat: number; lng: number; note: string | null };
  package: { size: PackageSize; note: string | null; declared_value_minor: number };
  currency: Currency;
  fee_minor: number;
  waiting_minor: number;
  cod_minor: number;
  payment_method: 'wallet' | 'card' | 'invoice';
  merchant_reference: string | null;
  distance_m: number;
  rider_id: string | null;
  attempts: number;
  scheduled_for: string | null;
  promised_at: string | null;
  confirmed_at: string | null;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  returned_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export interface OrderRow extends Order {
  store_name: string;
  merchant: { id: string; name: string };
  rider_name: string | null;
  is_late: boolean;
}

export interface OrderEvent {
  id: number;
  type: string;
  from: OrderStatus | null;
  to: OrderStatus | null;
  actor: string;
  data: Record<string, unknown>;
  at: string;
}

export interface Proof {
  id: string;
  kind: 'code' | 'photo' | 'signature';
  received_by: string | null;
  photo_ref: string | null;
  cod_collected_minor: number | null;
  note: string | null;
  created_at: string;
}

export interface OrderDetail extends Order {
  merchant_id: string;
  delivery_code: string | null;
  events: OrderEvent[];
  proofs: Proof[];
  rider: {
    id: string;
    name: string;
    phone: string;
    vehicle_type: string;
    plate_number: string | null;
    rating: number;
  } | null;
}

export interface Quote {
  id: string;
  store_id: string;
  service: Service;
  package_size: PackageSize;
  distance_m: number;
  estimated_minutes: number;
  currency: Currency;
  lines: { kind: string; label: string; amount_minor: number }[];
  subtotal_minor: number;
  surcharge_minor: number;
  discount_minor: number;
  total_minor: number;
  promo_code: string | null;
  expires_at: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  city: City;
  lat: number;
  lng: number;
  contact_name: string;
  contact_phone: string;
  opens_at: string;
  closes_at: string;
  is_default: boolean;
  is_open: boolean;
  archived_at: string | null;
}

export interface Zone {
  id: string;
  city: City;
  name: string;
  polygon: [number, number][];
  is_active: boolean;
}

export interface Slot {
  day: string;
  starts_at: string;
  ends_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  orders_count: number;
  last_order_at: string | null;
  blocked: boolean;
  created_at: string;
}

export interface CustomerDetail extends Customer {
  addresses: {
    id: string;
    address: string;
    lat: number;
    lng: number;
    note: string | null;
    last_used_at: string | null;
  }[];
  orders: Pick<Order, 'id' | 'code' | 'status' | 'fee_minor' | 'cod_minor' | 'created_at'>[];
}

export interface Merchant {
  id: string;
  name: string;
  slug: string;
  contact_email: string;
  contact_phone: string;
  city: City;
  currency: Currency;
  status: 'pending' | 'active' | 'suspended';
  billing_mode: 'prepaid' | 'invoice';
  credit_limit_minor: number;
  vat_number: string | null;
  locale: 'en' | 'fr' | 'sw';
  settings: {
    auto_dispatch: boolean;
    return_policy: 'return' | 'hold_at_hub';
    sms_recipient: boolean;
    default_package_size: PackageSize;
    low_balance_minor: number;
    payout_schedule: 'daily' | 'weekly';
  };
  approved_at: string | null;
  created_at: string;
}

export interface Member {
  user_id: string;
  full_name: string;
  email: string;
  role: MerchantRole;
  last_login_at: string | null;
  created_at: string;
}

export interface Invite {
  id: string;
  email: string;
  role: MerchantRole;
  expires_at: string;
}

export type NotificationPreferences = Record<
  'delivered' | 'returned' | 'failed_attempt' | 'low_balance' | 'payout' | 'invoice',
  boolean
>;

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  order_id: string | null;
  read: boolean;
  created_at: string;
}

export interface ApiKey {
  id: string;
  label: string;
  prefix: string;
  scopes: string[];
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  is_active: boolean;
  failure_count: number;
  disabled_at: string | null;
  created_at: string;
}

export interface WebhookDelivery {
  id: string;
  event_id: string;
  event_type: string;
  status: string;
  attempts: number;
  response_code: number | null;
  response_body: string | null;
  next_attempt_at: string | null;
  delivered_at: string | null;
  created_at: string;
  payload: unknown;
}

export interface BulkUpload {
  id: string;
  store_id: string;
  filename: string;
  status: 'validating' | 'ready' | 'processing' | 'done' | 'cancelled';
  total_rows: number;
  valid_rows: number;
  created_orders: number;
  created_at: string;
  finished_at: string | null;
}

export interface BulkUploadDetail extends BulkUpload {
  rows: {
    row: number;
    recipient_name: string;
    address: string;
    errors: string[];
    order: { id: string; code: string } | null;
  }[];
}

export interface Dashboard {
  currency: Currency;
  hasEverBooked: boolean;
  orders: number;
  delivered: number;
  returned: number;
  on_time: number;
  spent_minor: number;
  cod_minor: number;
  on_time_rate: number | null;
  days: { day: string; orders: number; delivered: number }[];
  top_areas: { name: string; orders: number }[];
}

export interface ExportFile {
  id: string;
  kind: string;
  from: string;
  to: string;
  city?: City;
  status: 'queued' | 'running' | 'ready' | 'failed' | 'expired';
  row_count: number | null;
  expires_at: string | null;
  created_at: string;
}

export interface Referrals {
  code: string;
  link: string;
  deliveries_needed: number;
  reward_minor: number;
  currency: Currency;
  referrals: { name: string; deliveries: number; status: string; created_at: string }[];
}

export type TicketStatus = 'open' | 'waiting_customer' | 'waiting_internal' | 'resolved' | 'closed';

export interface Ticket {
  id: string;
  number: number;
  subject: string;
  category: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: TicketStatus;
  channel: string;
  merchant: { id: string; name: string } | null;
  order: { id: string; code: string } | null;
  assignee: { id: string; name: string } | null;
  first_response_due_at: string;
  first_responded_at: string | null;
  resolve_due_at: string;
  resolved_at: string | null;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export interface TicketDetail extends Ticket {
  messages: {
    id: string;
    author: { type: 'customer' | 'agent' | 'system'; name: string | null };
    body: string;
    is_internal: boolean;
    created_at: string;
  }[];
}

export interface PublicTracking {
  code: string;
  status: OrderStatus;
  sender: string;
  recipient_first_name: string;
  dropoff: { address: string; lat: number; lng: number };
  pickup: { lat: number; lng: number };
  currency: Currency;
  cod_minor: number;
  scheduled_for: string | null;
  eta: { at: string; minutes: number; basis: string } | null;
  rider: {
    first_name: string;
    phone: string;
    vehicle_type: string;
    plate_number: string | null;
    rating: number;
  } | null;
  position: { lat: number; lng: number; recorded_at: string } | null;
  timeline: { status: OrderStatus; label: string; at: string }[];
  received_by: string | null;
  can_rate: boolean;
}
