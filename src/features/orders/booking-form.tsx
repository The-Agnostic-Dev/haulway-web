'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Card, Notice } from '@/components/ui';
import type {
  City,
  CustomerDetail,
  OrderDetail,
  PackageSize,
  Quote,
  Slot,
  Store,
  Wallet,
} from '@/lib/api/types';
import { bookOrder, getQuote } from './actions';
import {
  checkDraft,
  pointOf,
  priceKey,
  repeatDraft,
  type Area,
  type Draft,
  type DraftErrors,
} from './booking';
import { MoneyPart, ParcelPart, RecipientPart, ServicePart, type PartProps } from './booking-parts';
import { QuoteBox } from './quote-box';

interface Props {
  stores: Store[];
  areas: Area[];
  slots: Slot[];
  wallet: Wallet;
  customer?: CustomerDetail;
  from?: OrderDetail;
  payment: { invoice: boolean; card: boolean };
  packageSize: PackageSize;
  city: City;
}

function emptyDraft(props: Props): Draft {
  const store = props.stores.find((s) => s.is_default) ?? props.stores[0];
  const address = props.customer?.addresses[0];
  const base: Draft = {
    store_id: store?.id ?? '',
    service: 'standard',
    scheduled_for: '',
    recipient_name: props.customer?.name ?? '',
    recipient_phone: props.customer?.phone ?? '',
    address: address?.address ?? '',
    area: '',
    pin: address ? `${address.lat}, ${address.lng}` : '',
    note: address?.note ?? '',
    package_size: props.packageSize,
    package_note: '',
    declared_value: '',
    cod: '',
    payment_method: props.payment.invoice ? 'invoice' : 'wallet',
    promo_code: '',
    merchant_reference: '',
  };
  return props.from ? repeatDraft(props.from, base, props.areas) : base;
}

export function BookingForm(props: Props) {
  const [draft, setDraft] = useState(() => emptyDraft(props));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [message, setMessage] = useState<string>();
  const [priced, setPriced] = useState<{ quote: Quote; key: string }>();
  const [busy, startWork] = useTransition();
  const bookingKey = useRef<string>(undefined);

  const change = (values: Partial<Draft>) => {
    setDraft((old) => ({ ...old, ...values }));
    setErrors((old) => {
      const next = { ...old };
      for (const name of Object.keys(values) as (keyof Draft)[]) delete next[name];
      return next;
    });
  };

  // A quote only counts for the draft it was made for.
  const key = priceKey(draft, props.areas);
  const quote = priced && priced.key === key ? priced.quote : undefined;

  // The key of the newest quote wanted, so a slow answer for an older one is dropped.
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  const askPrice = () => {
    const found = checkDraft(draft, props.areas);
    setErrors(found);
    const point = pointOf(draft, props.areas);
    if (Object.keys(found).length || !point) return;
    const forKey = key;
    startWork(async () => {
      const answer = await getQuote(draft, point);
      if (keyRef.current !== forKey) return;
      setMessage(answer.message);
      if (answer.quote) {
        setPriced({ quote: answer.quote, key: forKey });
        bookingKey.current = crypto.randomUUID();
      }
    });
  };

  useEffect(() => {
    if (!props.from) return;
    const timer = setTimeout(askPrice, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!priced || priced.key === key) return;
    if (Object.keys(checkDraft(draft, props.areas)).length) return;
    const timer = setTimeout(askPrice, 400);
    return () => clearTimeout(timer);
  }, [key]);

  const book = () => {
    const found = checkDraft(draft, props.areas);
    setErrors(found);
    const point = pointOf(draft, props.areas);
    if (Object.keys(found).length || !point || !quote || !bookingKey.current) return;
    const key = bookingKey.current;
    startWork(async () => {
      const answer = await bookOrder(draft, point, quote.id, key);
      if (answer?.message) {
        setMessage(answer.message);
        // Some refusals last (the quote ran out), so the next try is a new booking.
        setPriced(undefined);
      }
    });
  };

  if (props.stores.length === 0) {
    return <Notice tone="warn">Add a store first. We need to know where to pick up.</Notice>;
  }
  const part: PartProps = { draft, errors, change };
  return (
    <div className="columns">
      <div className="stack">
        {message && <Notice tone="bad">{message}</Notice>}
        <RecipientPart {...part} areas={props.areas} customer={props.customer} />
        <ParcelPart {...part} />
        <ServicePart {...part} stores={props.stores} slots={props.slots} city={props.city} />
        <MoneyPart {...part} payment={props.payment} currency={props.wallet.currency} />
      </div>
      <Card title="Price">
        <QuoteBox
          quote={quote}
          busy={busy}
          onPrice={askPrice}
          onBook={book}
          method={draft.payment_method}
          available={props.wallet.available_minor}
        />
      </Card>
    </div>
  );
}
