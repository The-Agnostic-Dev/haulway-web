import Link from 'next/link';
import type { City } from '@/lib/api/types';
import { CITIES, CITY_NAME } from '@/lib/dates';
import { withParams, type SearchParams } from '@/lib/url';

/** Most work in operations is for one city at a time. */
export function CityTabs(props: {
  path: string;
  params: SearchParams;
  city?: City;
  all?: boolean;
}) {
  const link = (city?: City) => withParams(props.path, props.params, { city, cursor: undefined });
  return (
    <nav className="tabs" aria-label="City">
      {props.all && (
        <Link href={link()} aria-current={props.city ? undefined : 'page'}>
          All cities
        </Link>
      )}
      {CITIES.map((city) => (
        <Link key={city} href={link(city)} aria-current={city === props.city ? 'page' : undefined}>
          {CITY_NAME[city]}
        </Link>
      ))}
    </nav>
  );
}
