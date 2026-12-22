import Link from 'next/link';
import { TrackForm } from '@/features/tracking/track-form';

export default function Home() {
  return (
    <div className="center stack">
      <h1>Haulway</h1>
      <p>Same-day deliveries for shops in Lagos, Accra and Nairobi.</p>
      <section className="card">
        <h2>Track a delivery</h2>
        <TrackForm />
      </section>
      <div className="row">
        <Link className="button" href="/sign-in">
          Sign in
        </Link>
        <Link className="button quiet" href="/sign-up">
          Open a shop account
        </Link>
      </div>
    </div>
  );
}
