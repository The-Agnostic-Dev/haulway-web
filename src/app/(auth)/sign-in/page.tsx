import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, Field, Submit } from '@/components/form';
import { Notice } from '@/components/ui';
import { signIn } from '@/features/account/actions';
import { readParams } from '@/lib/url';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInPage(props: PageProps<'/sign-in'>) {
  const params = await readParams(props.searchParams);
  return (
    <>
      <h1>Sign in</h1>
      {params.ended && <Notice>You were signed out. Sign in to go on.</Notice>}
      {params.reset && <Notice tone="good">Your password was changed. Sign in with it.</Notice>}
      <section className="card">
        <ActionForm action={signIn}>
          <input type="hidden" name="next" value={params.next ?? ''} />
          <Field
            name="email"
            label="Email"
            input={{ type: 'email', autoComplete: 'email', required: true }}
          />
          <Field
            name="password"
            label="Password"
            input={{ type: 'password', autoComplete: 'current-password', required: true }}
          />
          <Submit>Sign in</Submit>
        </ActionForm>
      </section>
      <div className="between">
        <Link href="/forgot-password">Forgot your password?</Link>
        <Link href="/sign-up">Open a shop account</Link>
      </div>
    </>
  );
}
