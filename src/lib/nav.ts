import type { MerchantRole, StaffRole } from './api/types';

export interface NavGroup {
  title?: string;
  items: { href: string; text: string }[];
}

/** The start page is only current when you are on it, other items also for pages below them. */
export function isCurrent(path: string, href: string, root: string): boolean {
  return href === root ? path === root : path === href || path.startsWith(`${href}/`);
}

export function shopNav(role: MerchantRole, billing: 'prepaid' | 'invoice'): NavGroup[] {
  const money = [
    { href: '/m/wallet', text: 'Wallet' },
    { href: '/m/payouts', text: 'Payouts' },
    ...(billing === 'invoice' ? [{ href: '/m/invoices', text: 'Invoices' }] : []),
  ];
  return [
    {
      items: [
        { href: '/m', text: 'Overview' },
        { href: '/m/orders', text: 'Deliveries' },
        { href: '/m/bulk', text: 'Upload a list' },
        { href: '/m/customers', text: 'Customers' },
      ],
    },
    { title: 'Money', items: money },
    {
      title: 'Help',
      items: [
        { href: '/m/claims', text: 'Claims' },
        { href: '/m/support', text: 'Support' },
        { href: '/m/reports', text: 'Reports' },
      ],
    },
    {
      title: 'Settings',
      items: [
        { href: '/m/settings', text: 'Business' },
        { href: '/m/stores', text: 'Stores' },
        ...(role === 'staff' ? [] : [{ href: '/m/bank', text: 'Bank account' }]),
        { href: '/m/team', text: 'Team' },
        ...(role === 'staff' ? [] : [{ href: '/m/developers', text: 'Developers' }]),
        { href: '/m/referrals', text: 'Invite a shop' },
      ],
    },
  ];
}

export function opsNav(role: StaffRole): NavGroup[] {
  const can = (...roles: StaffRole[]) => role === 'admin' || roles.includes(role);
  return [
    {
      items: [
        { href: '/ops', text: 'Today' },
        { href: '/ops/dispatch', text: 'Dispatch' },
        { href: '/ops/orders', text: 'Deliveries' },
        { href: '/ops/hubs', text: 'Hubs' },
        { href: '/ops/incidents', text: 'Incidents' },
      ],
    },
    {
      title: 'People',
      items: [
        { href: '/ops/merchants', text: 'Shops' },
        { href: '/ops/riders', text: 'Riders' },
      ],
    },
    {
      title: 'Money',
      items: [
        { href: '/ops/cash', text: 'Rider cash' },
        { href: '/ops/payouts', text: 'Payouts' },
        ...(can('finance') ? [{ href: '/ops/invoices', text: 'Invoices' }] : []),
        ...(can('finance') ? [{ href: '/ops/bank-accounts', text: 'Bank accounts' }] : []),
        { href: '/ops/reports', text: 'Reports' },
      ],
    },
    {
      title: 'Set-up',
      items: [
        { href: '/ops/pricing', text: 'Prices' },
        { href: '/ops/promotions', text: 'Promo codes' },
        { href: '/ops/calendar', text: 'Opening hours' },
        ...(can('ops') ? [{ href: '/ops/flags', text: 'Features' }] : []),
        { href: '/support', text: 'Support desk' },
      ],
    },
  ];
}

export const SUPPORT_NAV: NavGroup[] = [
  {
    items: [
      { href: '/support', text: 'Tickets' },
      { href: '/support/find', text: 'Find a delivery' },
      { href: '/support/claims', text: 'Claims' },
      { href: '/support/refunds', text: 'Refunds' },
    ],
  },
  { title: 'More', items: [{ href: '/ops', text: 'Operations' }] },
];
