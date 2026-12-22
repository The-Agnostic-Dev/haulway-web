import { signOut } from '@/features/account/actions';

export const metadata = { title: 'Rider app' };

export default function RiderAppPage() {
  return (
    <main className="center stack">
      <h1>Use the Haulway app on your phone</h1>
      <p>Your trips, cash and earnings are in the rider app. This website is for shops.</p>
      <form action={signOut}>
        <button className="button quiet">Sign out</button>
      </form>
    </main>
  );
}
