import type { ReactNode } from 'react';
import type { SearchParams } from '@/lib/url';

export interface Filter {
  name: string;
  label: string;
  type?: 'search' | 'date';
  options?: { value: string; text: string }[];
  placeholder?: string;
}

/** A plain GET form, so a filtered list can be shared by its address. */
export function FilterForm(props: {
  params: SearchParams;
  filters: Filter[];
  keep?: string[];
  children?: ReactNode;
}) {
  return (
    <form className="filters">
      {(props.keep ?? []).map(
        (name) =>
          props.params[name] && (
            <input key={name} type="hidden" name={name} value={props.params[name]} />
          ),
      )}
      {props.filters.map((filter) => (
        <label className="field" key={filter.name}>
          <span className="label">{filter.label}</span>
          {filter.options ? (
            <select name={filter.name} defaultValue={props.params[filter.name] ?? ''}>
              <option value="">All</option>
              {filter.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.text}
                </option>
              ))}
            </select>
          ) : (
            <input
              name={filter.name}
              type={filter.type ?? 'search'}
              placeholder={filter.placeholder}
              defaultValue={props.params[filter.name]}
            />
          )}
        </label>
      ))}
      {props.children}
      <button className="button quiet">Show</button>
    </form>
  );
}
