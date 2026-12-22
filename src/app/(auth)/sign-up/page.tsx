import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, Field, SelectField, Submit } from '@/components/form';
import { signUp } from '@/features/account/actions';
import { CITIES, CITY_NAME } from '@/lib/dates';
import { readParams } from '@/lib/url';

export const metadata: Metadata = { title: 'Open a shop account' };

export default async function SignUpPage(props: PageProps<'/sign-up'>) {
  const { ref } = await readParams(props.searchParams);
  return (
    <>
      <h1>Open a shop account</h1>
      <p className="muted">We check new accounts on working days, usually within a few hours.</p>
      <section className="card">
        <ActionForm action={signUp}>
          <Field name="business_name" label="Name of your business" input={{ required: true }} />
          <SelectField
            name="city"
            label="City"
            options={CITIES.map((c) => ({ value: c, text: CITY_NAME[c] }))}
          />
          <Field
            name="full_name"
            label="Your name"
            input={{ autoComplete: 'name', required: true }}
          />
          <Field
            name="email"
            label="Email"
            input={{ type: 'email', autoComplete: 'email', required: true }}
          />
          <Field
            name="phone"
            label="Phone"
            input={{ type: 'tel', autoComplete: 'tel', required: true }}
          />
          <Field
            name="password"
            label="Password"
            hint="At least 8 characters"
            input={{ type: 'password', autoComplete: 'new-password', minLength: 8, required: true }}
          />
          <Field
            name="referral_code"
            label="Invitation code (optional)"
            input={{ defaultValue: ref }}
          />
          <Submit>Open account</Submit>
        </ActionForm>
      </section>
      <Link href="/sign-in">I have an account</Link>
    </>
  );
}
