import type { ReactNode } from 'react';
import { Empty } from './ui';

export interface Column<T> {
  head: string;
  cell: (row: T) => ReactNode;
  num?: boolean;
}

export function DataTable<T>(props: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  empty: ReactNode;
  caption?: string;
}) {
  if (props.rows.length === 0) return <Empty>{props.empty}</Empty>;
  return (
    <div className="card tablewrap" style={{ padding: 0 }}>
      <table>
        {props.caption && <caption className="muted small">{props.caption}</caption>}
        <thead>
          <tr>
            {props.columns.map((c) => (
              <th key={c.head} className={c.num ? 'num' : undefined} scope="col">
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row) => (
            <tr key={props.rowKey(row)}>
              {props.columns.map((c) => (
                <td key={c.head} className={c.num ? 'num' : undefined}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
