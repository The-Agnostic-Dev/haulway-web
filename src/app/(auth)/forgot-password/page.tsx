import { ActionForm, Field, Submit } from '@/components/form';
import { forgotPassword } from '@/features/account/actions';

export const metadata = { title: 'Forgot your password' };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1>Forgot your password?</h1>
      <section className="card">
        <ActionForm
          action={forgotPassword}
          done="If there is an account with this address, an email with a link is on its way."
        >
          <Field name="email" label="Email" input={{ type: 'email', required: true }} />
          <Submit>Send me a link</Submit>
        </ActionForm>
      </section>
    </>
  );
}
