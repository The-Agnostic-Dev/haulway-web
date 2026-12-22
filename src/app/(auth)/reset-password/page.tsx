import { ActionForm, Field, Submit } from '@/components/form';
import { resetPassword } from '@/features/account/actions';
import { readParams } from '@/lib/url';

export const metadata = { title: 'New password' };

export default async function ResetPasswordPage(props: PageProps<'/reset-password'>) {
  const { token } = await readParams(props.searchParams);
  return (
    <>
      <h1>Choose a new password</h1>
      <section className="card">
        <ActionForm action={resetPassword}>
          <input type="hidden" name="token" value={token ?? ''} />
          <Field
            name="password"
            label="New password"
            hint="At least 8 characters"
            input={{ type: 'password', autoComplete: 'new-password', minLength: 8, required: true }}
          />
          <Submit>Save</Submit>
        </ActionForm>
      </section>
    </>
  );
}
