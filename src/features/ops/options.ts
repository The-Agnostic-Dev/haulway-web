import { CITIES, CITY_NAME } from '@/lib/dates';

export const STATUS_OPTIONS = [
  { value: 'pending', text: 'New, to check' },
  { value: 'active', text: 'Active' },
  { value: 'suspended', text: 'Suspended' },
];

export const CITY_OPTIONS = CITIES.map((c) => ({ value: c, text: CITY_NAME[c] }));

export const VEHICLE_OPTIONS = [
  { value: 'bicycle', text: 'Bicycle' },
  { value: 'motorbike', text: 'Motorbike' },
  { value: 'car', text: 'Car' },
  { value: 'van', text: 'Van' },
];
