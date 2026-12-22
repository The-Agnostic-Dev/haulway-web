import Link from 'next/link';
import { ActionForm, Field, Submit } from '@/components/form';
import { Card, Facts } from '@/components/ui';
import { changePassword } from '@/features/account/actions';
import { currentUser, homeFor } from '@/lib/auth';
import { words } from '@/lib/labels';

export const metadata = { title: 'Your account' };

export default async function AccountPage() {
  const user = await currentUser();
  return (
    <main className="center stack">
      <Link href={homeFor(user)}>Back</Link>
      <h1>Your account</h1>
      <Card>
        <Facts
          items={[
            ['Name', user.full_name],
            ['Email', user.email],
            ['Phone', user.phone],
            ['Role', words(user.merchant_role ?? user.role)],
          ]}
        />
      </Card>
      <Card title="Change your password">
        <ActionForm action={changePassword} done="Your password was changed." resetOnDone>
          <Field
            name="current_password"
            label="Current password"
            input={{ type: 'password', autoComplete: 'current-password', required: true }}
          />
          <Field
            name="password"
            label="New password"
            input={{ type: 'password', autoComplete: 'new-password', minLength: 8, required: true }}
          />
          <Submit>Change password</Submit>
        </ActionForm>
      </Card>
    </main>
  );
}
