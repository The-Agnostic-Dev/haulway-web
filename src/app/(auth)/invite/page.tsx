import { ActionForm, Field, Submit } from '@/components/form';
import { acceptInvite } from '@/features/account/actions';
import { readParams } from '@/lib/url';

export const metadata = { title: 'Join a team' };

export default async function InvitePage(props: PageProps<'/invite'>) {
  const { token } = await readParams(props.searchParams);
  return (
    <>
      <h1>Join your team</h1>
      <p className="muted">
        Have an account already? Leave both fields empty and we add the shop to it.
      </p>
      <section className="card">
        <ActionForm action={acceptInvite}>
          <input type="hidden" name="token" value={token ?? ''} />
          <Field name="full_name" label="Your name" input={{ autoComplete: 'name' }} />
          <Field
            name="password"
            label="Choose a password"
            input={{ type: 'password', autoComplete: 'new-password', minLength: 8 }}
          />
          <Submit>Join</Submit>
        </ActionForm>
      </section>
    </>
  );
}
