import type { Store } from '@/lib/api/types';
import { SERVICE } from '@/lib/labels';
import type { SearchParams } from '@/lib/url';

/** A plain GET form: filters are in the address and can be shared. */
export function OrderFilters({ params, stores }: { params: SearchParams; stores?: Store[] }) {
  return (
    <form className="filters">
      {params.city && <input type="hidden" name="city" value={params.city} />}
      {params.show && <input type="hidden" name="show" value={params.show} />}
      <label className="field">
        <span className="label">Search</span>
        <input name="q" defaultValue={params.q} placeholder="Code, name, phone" type="search" />
      </label>
      {stores && stores.length > 1 && (
        <label className="field">
          <span className="label">Store</span>
          <select name="store" defaultValue={params.store ?? ''}>
            <option value="">All stores</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span className="label">Service</span>
        <select name="service" defaultValue={params.service ?? ''}>
          <option value="">Any</option>
          {Object.entries(SERVICE).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="label">From</span>
        <input type="date" name="from" defaultValue={params.from} />
      </label>
      <label className="field">
        <span className="label">To</span>
        <input type="date" name="to" defaultValue={params.to} />
      </label>
      <label className="check">
        <input type="checkbox" name="late" value="1" defaultChecked={Boolean(params.late)} />
        Late only
      </label>
      <button className="button quiet">Show</button>
    </form>
  );
}
